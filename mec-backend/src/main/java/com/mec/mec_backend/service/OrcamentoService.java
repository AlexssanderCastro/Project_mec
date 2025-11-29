package com.mec.mec_backend.service;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.stream.Collectors;

import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.mec.mec_backend.dto.ItemOrcamentoRequest;
import com.mec.mec_backend.dto.OrcamentoResponse;
import com.mec.mec_backend.model.ItemOrcamento;
import com.mec.mec_backend.model.Orcamento;
import com.mec.mec_backend.model.OrdemServico;
import com.mec.mec_backend.model.OrdemStatus;
import com.mec.mec_backend.model.Produto;
import com.mec.mec_backend.repository.ItemOrcamentoRepository;
import com.mec.mec_backend.repository.OrcamentoRepository;
import com.mec.mec_backend.repository.OrdemServicoRepository;
import com.mec.mec_backend.repository.ProdutoRepository;

import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class OrcamentoService {

    private final OrcamentoRepository orcamentoRepository;
    private final ItemOrcamentoRepository itemOrcamentoRepository;
    private final OrdemServicoRepository ordemServicoRepository;
    private final ProdutoRepository produtoRepository;
    private final com.mec.mec_backend.repository.OrdemHistoricoRepository ordemHistoricoRepository;

    public OrcamentoResponse buscarPorId(Long id) {
        Orcamento o = orcamentoRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Orçamento não encontrado"));
        return OrcamentoResponse.fromEntity(o);
    }

    
    @Transactional
    @SuppressWarnings("UnnecessaryBoxing")
    @PreAuthorize("hasRole('GERENTE')")
        public OrcamentoResponse updateOrcamento(Long orcamentoId, List<ItemOrcamentoRequest> itemsPayload,
            BigDecimal maoDeObra, BigDecimal desconto, BigDecimal impostos, String diagnostico) {
        Orcamento orc = orcamentoRepository.findById(orcamentoId)
                .orElseThrow(() -> new RuntimeException("Orçamento não encontrado"));

        OrdemServico ordem = orc.getOrdemServico();
        if (ordem != null && ordem.getStatus() != OrdemStatus.EM_ANALISE) {
            throw new RuntimeException("Não é possível editar orçamento após submissão");
        }

        
        Map<Long, ItemOrcamento> existingById = orc.getItens().stream()
                .filter(i -> i.getId() != null)
                .collect(Collectors.toMap(ItemOrcamento::getId, i -> i));

        
        Set<Long> incomingIds = itemsPayload.stream()
                .map(ItemOrcamentoRequest::getId)
                .filter(id -> id != null)
                .collect(Collectors.toSet());

        
        List<ItemOrcamento> toRemove = orc.getItens().stream()
                .filter(i -> i.getId() != null && !incomingIds.contains(i.getId()))
                .collect(Collectors.toList());

        for (ItemOrcamento rem : toRemove) {
            itemOrcamentoRepository.delete(rem);
            // also remove from the in-memory collection to avoid Hibernate trying to merge a deleted instance
            orc.getItens().remove(rem);
        }

        
        for (ItemOrcamentoRequest req : itemsPayload) {
            if (req.getId() != null && existingById.containsKey(req.getId())) {
                ItemOrcamento item = existingById.get(req.getId());

                if (req.getProdutoId() != null) {
                    Produto p = produtoRepository.findById(req.getProdutoId())
                            .orElseThrow(() -> new RuntimeException("Produto não encontrado"));
                    item.setProduto(p);
                    if (req.getValorUnitario() == null) item.setValorUnitario(p.getPrecoAtual());
                }

                if (req.getValorUnitario() != null) item.setValorUnitario(req.getValorUnitario());
                if (req.getDescricao() != null) item.setDescricao(req.getDescricao());
                if (req.getQuantidade() != null) item.setQuantidade(req.getQuantidade());

                itemOrcamentoRepository.save(item);
            } else {
                
                ItemOrcamento item = new ItemOrcamento();
                item.setOrcamento(orc);
                if (req.getProdutoId() != null) {
                    Produto p = produtoRepository.findById(req.getProdutoId())
                            .orElseThrow(() -> new RuntimeException("Produto não encontrado"));
                    item.setProduto(p);
                    item.setValorUnitario(req.getValorUnitario() != null ? req.getValorUnitario() : p.getPrecoAtual());
                } else {
                    item.setValorUnitario(req.getValorUnitario() != null ? req.getValorUnitario() : BigDecimal.ZERO);
                }
                item.setDescricao(req.getDescricao());
                item.setQuantidade(req.getQuantidade() != null ? req.getQuantidade() : Integer.valueOf(1));
                itemOrcamentoRepository.save(item);
            }
        }

        
        if (maoDeObra != null) orc.setMaoDeObra(maoDeObra);
        if (desconto != null) orc.setDesconto(desconto);
        if (impostos != null) orc.setImpostos(impostos);
        if (diagnostico != null) orc.setDiagnostico(diagnostico);

        orc.recalcularTotais();
        orcamentoRepository.save(orc);

        return OrcamentoResponse.fromEntity(orc);
    }

    @Transactional
    @SuppressWarnings("UnnecessaryBoxing")
    @PreAuthorize("hasRole('GERENTE')")
    public OrcamentoResponse addItem(Long orcamentoId, ItemOrcamentoRequest req) {
        Orcamento orc = orcamentoRepository.findById(orcamentoId)
                .orElseThrow(() -> new RuntimeException("Orçamento não encontrado"));

        
        OrdemServico ordem = orc.getOrdemServico();
        if (ordem != null && ordem.getStatus() != OrdemStatus.EM_ANALISE) {
            throw new RuntimeException("Não é possível editar orçamento após submissão");
        }

        ItemOrcamento item = new ItemOrcamento();
        item.setOrcamento(orc);
        if (req.getProdutoId() != null) {
            Produto p = produtoRepository.findById(req.getProdutoId())
                    .orElseThrow(() -> new RuntimeException("Produto não encontrado"));
            item.setProduto(p);
            
            if (req.getValorUnitario() == null) {
                item.setValorUnitario(p.getPrecoAtual());
            } else {
                item.setValorUnitario(req.getValorUnitario());
            }
        } else {
            item.setValorUnitario(req.getValorUnitario() != null ? req.getValorUnitario() : null);
        }
        item.setDescricao(req.getDescricao());
        item.setQuantidade(req.getQuantidade() != null ? req.getQuantidade() : Integer.valueOf(1));

        itemOrcamentoRepository.save(item);

        
        orc.recalcularTotais();
        orcamentoRepository.save(orc);

        return OrcamentoResponse.fromEntity(orc);
    }

    @Transactional
    @PreAuthorize("hasRole('GERENTE')")
    public OrcamentoResponse updateItem(Long itemId, ItemOrcamentoRequest req) {
        ItemOrcamento item = itemOrcamentoRepository.findById(itemId)
                .orElseThrow(() -> new RuntimeException("Item do orçamento não encontrado"));

        Orcamento orc = item.getOrcamento();
        OrdemServico ordem = orc.getOrdemServico();
        if (ordem != null && ordem.getStatus() != OrdemStatus.EM_ANALISE) {
            throw new RuntimeException("Não é possível editar orçamento após submissão");
        }

        if (req.getProdutoId() != null) {
            Produto p = produtoRepository.findById(req.getProdutoId())
                    .orElseThrow(() -> new RuntimeException("Produto não encontrado"));
            item.setProduto(p);
            if (req.getValorUnitario() == null) item.setValorUnitario(p.getPrecoAtual());
        }

        if (req.getValorUnitario() != null) item.setValorUnitario(req.getValorUnitario());
        if (req.getDescricao() != null) item.setDescricao(req.getDescricao());
        if (req.getQuantidade() != null) item.setQuantidade(req.getQuantidade());

        itemOrcamentoRepository.save(item);

        orc.recalcularTotais();
        orcamentoRepository.save(orc);

        return OrcamentoResponse.fromEntity(orc);
    }

    @Transactional
    @PreAuthorize("hasRole('GERENTE')")
    public OrcamentoResponse removeItem(Long itemId) {
        ItemOrcamento item = itemOrcamentoRepository.findById(itemId)
                .orElseThrow(() -> new RuntimeException("Item do orçamento não encontrado"));

        Orcamento orc = item.getOrcamento();
        OrdemServico ordem = orc.getOrdemServico();
        if (ordem != null && ordem.getStatus() != OrdemStatus.EM_ANALISE) {
            throw new RuntimeException("Não é possível editar orçamento após submissão");
        }

        itemOrcamentoRepository.delete(item);
        // remove from parent collection to prevent deleted instance from being merged
        orc.getItens().remove(item);

        orc.recalcularTotais();
        orcamentoRepository.save(orc);

        return OrcamentoResponse.fromEntity(orc);
    }

    @Transactional
    @PreAuthorize("hasRole('GERENTE')")
    public OrcamentoResponse submitOrcamento(Long orcamentoId) {
        return submitOrcamento(orcamentoId, null, null, null, null, null);
    }

    @Transactional
    @PreAuthorize("hasRole('GERENTE')")
    public OrcamentoResponse submitOrcamento(Long orcamentoId, List<ItemOrcamentoRequest> itemsPayload,
            BigDecimal maoDeObra, BigDecimal desconto, BigDecimal impostos, String diagnostico) {
        // if items payload provided, use updateOrcamento to synchronize items and fields
        if (itemsPayload != null) {
            updateOrcamento(orcamentoId, itemsPayload, maoDeObra, desconto, impostos, diagnostico);
        } else if (maoDeObra != null || desconto != null || impostos != null || diagnostico != null) {
            // only scalar fields provided: update them directly
            Orcamento tmp = orcamentoRepository.findById(orcamentoId)
                    .orElseThrow(() -> new RuntimeException("Orçamento não encontrado"));
            OrdemServico ordemTmp = tmp.getOrdemServico();
            if (ordemTmp != null && ordemTmp.getStatus() != OrdemStatus.EM_ANALISE) {
                throw new RuntimeException("Não é possível editar orçamento após submissão");
            }
            if (maoDeObra != null) tmp.setMaoDeObra(maoDeObra);
            if (desconto != null) tmp.setDesconto(desconto);
            if (impostos != null) tmp.setImpostos(impostos);
            if (diagnostico != null) tmp.setDiagnostico(diagnostico);
            tmp.recalcularTotais();
            orcamentoRepository.save(tmp);
        }

        Orcamento orc = orcamentoRepository.findById(orcamentoId)
                .orElseThrow(() -> new RuntimeException("Orçamento não encontrado"));

        orc.recalcularTotais();
        orc.setSubmittedAt(LocalDateTime.now());
        orc.setSubmittedBy(getCurrentUser());
        orcamentoRepository.save(orc);

        OrdemServico ordem = orc.getOrdemServico();
        if (ordem == null) {
            throw new RuntimeException("Ordem de serviço vinculada não encontrada");
        }

        ordem.setStatus(OrdemStatus.AGUARDANDO_CONFIRMACAO);
        ordemServicoRepository.save(ordem);

        // add history entry for orçamento submission
        com.mec.mec_backend.model.OrdemHistorico h = new com.mec.mec_backend.model.OrdemHistorico();
        h.setOrdemServico(ordem);
        h.setAcao("ORCAMENTO_SUBMETIDO_PARA_CONFIRMACAO");
        h.setDetalhes("Orçamento submetido para confirmação");
        h.setUsuario(getCurrentUser());
        h.setCreatedAt(java.time.LocalDateTime.now());
        ordemHistoricoRepository.save(h);

        return OrcamentoResponse.fromEntity(orc);
    }

    private String getCurrentUser() {
        try {
            Authentication auth = SecurityContextHolder.getContext().getAuthentication();
            if (auth != null && auth.getName() != null) return auth.getName();
        } catch (Exception e) {
            
        }
        return "system";
    }

    public List<OrcamentoResponse> listarPorCliente(Long clienteId) {
        return orcamentoRepository.findByCliente_Id(clienteId)
                .stream()
                .map(OrcamentoResponse::fromEntity)
                .toList();
    }
}

