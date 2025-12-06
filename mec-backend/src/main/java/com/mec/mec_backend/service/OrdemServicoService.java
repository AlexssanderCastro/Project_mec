package com.mec.mec_backend.service;

import java.time.LocalDateTime;
import java.util.List;

import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.mec.mec_backend.dto.OrdemServicoRequest;
import com.mec.mec_backend.dto.OrdemServicoResponse;
import com.mec.mec_backend.model.Cliente;
import com.mec.mec_backend.model.Orcamento;
import com.mec.mec_backend.model.OrdemHistorico;
import com.mec.mec_backend.model.OrdemServico;
import com.mec.mec_backend.model.Usuario;
import com.mec.mec_backend.model.Veiculo;
import com.mec.mec_backend.model.enums.OrdemStatus;
import com.mec.mec_backend.repository.ClienteRepository;
import com.mec.mec_backend.repository.OrcamentoRepository;
import com.mec.mec_backend.repository.OrdemHistoricoRepository;
import com.mec.mec_backend.repository.OrdemServicoRepository;
import com.mec.mec_backend.repository.UsuarioRepository;
import com.mec.mec_backend.repository.VeiculoRepository;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;

@Service
@RequiredArgsConstructor
@Slf4j
public class OrdemServicoService {

    private final OrdemServicoRepository ordemServicoRepository;
    private final ClienteRepository clienteRepository;
    private final VeiculoRepository veiculoRepository;
    private final UsuarioRepository usuarioRepository;
    private final OrcamentoRepository orcamentoRepository;
    private final OrdemHistoricoRepository ordemHistoricoRepository;

    public java.util.List<OrdemServicoResponse> listarMinhasParaUsuario() {
        try {
            Authentication auth = SecurityContextHolder.getContext().getAuthentication();
            if (auth == null) return java.util.List.of();
            Object principal = auth.getPrincipal();
            String username = null;
            if (principal instanceof com.mec.mec_backend.security.UserDetailsImpl ud) {
                username = ud.getUsername();
            }
            if (username == null) return java.util.List.of();
            Usuario u = usuarioRepository.findByUsername(username).orElse(null);
            if (u == null) return java.util.List.of();
            if (u.getRole() == com.mec.mec_backend.model.Role.GERENTE) {
                return listarTodos();
            }
            var clienteOpt = clienteRepository.findByUsuario(u);
            if (clienteOpt.isEmpty()) return java.util.List.of();
            var cliente = clienteOpt.get();
            var list = listarPorCliente(cliente.getId());
            var filtered = list.stream().filter(s -> {
                boolean keep = s.getStatus() != OrdemStatus.CRIADA;
                try {
                    log.info("[ordens/minhas] Order {} status={} veiculo={} orcamentoId={} observacoesPresent={} valorTotalPresent={} -> keep={}",
                            s.getId(), s.getStatus(), s.getVeiculo() != null ? s.getVeiculo().getId() : null,
                            s.getOrcamentoId(), s.getObservacoes() != null && !s.getObservacoes().trim().isEmpty(), s.getValorTotal() != null, keep);
                } catch (Exception e) {
                }
                return keep;
            }).collect(java.util.stream.Collectors.toList());
            return filtered;
        } catch (Exception e) {
            return java.util.List.of();
        }
    }

    public OrdemServicoResponse buscarPorId(Long id) {
        OrdemServico ordem = ordemServicoRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Ordem de serviço não encontrada"));
        return OrdemServicoResponse.fromEntity(ordem);
    }

    @PreAuthorize("hasRole('GERENTE') or @permissionService.isOrdemOwner(#ordemId)")
    @Transactional
    public OrdemServicoResponse cancelarOrdem(Long ordemId, String motivo) {
        OrdemServico ordem = ordemServicoRepository.findById(ordemId)
                .orElseThrow(() -> new RuntimeException("Ordem de serviço não encontrada"));

        
        if (!(ordem.getStatus() == OrdemStatus.EM_ANALISE || ordem.getStatus() == OrdemStatus.AGUARDANDO_CONFIRMACAO
                || ordem.getStatus() == OrdemStatus.EM_ANDAMENTO)) {
            throw new RuntimeException("Status atual não permite cancelamento");
        }

        ordem.setStatus(OrdemStatus.CANCELADA);
        ordem.setCancelledBy(getCurrentUser());
        if (motivo != null && !motivo.isBlank()) {
            String obs = ordem.getObservacoes() == null ? motivo : ordem.getObservacoes() + "\nCANCELADO: " + motivo;
            ordem.setObservacoes(obs);
        }

        OrdemServico saved = ordemServicoRepository.save(ordem);

        OrdemHistorico h = new OrdemHistorico();
        h.setOrdemServico(saved);
        h.setAcao("SERVICO_CANCELADO");
        h.setDetalhes(motivo != null && !motivo.isBlank() ? "Serviço cancelado: " + motivo : "Serviço cancelado");
        h.setUsuario(getCurrentUser());
        h.setCreatedAt(LocalDateTime.now());
        ordemHistoricoRepository.save(h);

        return OrdemServicoResponse.fromEntity(saved);
    }

    @PreAuthorize("hasRole('GERENTE') or @permissionService.isOrdemOwner(#ordemId)")
    @Transactional
    public OrdemServicoResponse aprovarEIniciarOrdem(Long ordemId) {
        OrdemServico ordem = ordemServicoRepository.findById(ordemId)
                .orElseThrow(() -> new RuntimeException("Ordem de serviço não encontrada"));

        if (ordem.getStatus() != OrdemStatus.AGUARDANDO_CONFIRMACAO) {
            throw new RuntimeException("Aprovação só permitida quando status for AGUARDANDO_CONFIRMACAO");
        }

        ordem.setStatus(OrdemStatus.EM_ANDAMENTO);
        ordem.setApprovedBy(getCurrentUser());
        ordem.setStartedBy(getCurrentUser());
        if (ordem.getDataInicio() == null) {
            ordem.setDataInicio(LocalDateTime.now());
        }

        OrdemServico saved = ordemServicoRepository.save(ordem);

        OrdemHistorico h = new OrdemHistorico();
        h.setOrdemServico(saved);
        h.setAcao("SERVICO_CONFIRMADO_PARA_CONSERTO");
        h.setDetalhes("Serviço confirmado e iniciado o conserto");
        h.setUsuario(getCurrentUser());
        h.setCreatedAt(LocalDateTime.now());
        ordemHistoricoRepository.save(h);

        return OrdemServicoResponse.fromEntity(saved);
    }

    @PreAuthorize("hasRole('GERENTE')")
    @Transactional
    public OrdemServicoResponse marcarFinalizando(Long ordemId) {
        OrdemServico ordem = ordemServicoRepository.findById(ordemId)
                .orElseThrow(() -> new RuntimeException("Ordem de serviço não encontrada"));

        if (ordem.getStatus() != OrdemStatus.EM_ANDAMENTO) {
            throw new RuntimeException("Só é possível marcar Finalizando quando estiver em Consertando/EM_ANDAMENTO");
        }

        ordem.setStatus(OrdemStatus.EM_FINALIZACAO);
        ordem.setUpdatedBy(getCurrentUser());
        OrdemServico saved = ordemServicoRepository.save(ordem);

        OrdemHistorico h = new OrdemHistorico();
        h.setOrdemServico(saved);
        h.setAcao("CONSERTO_FINALIZADO");
        h.setDetalhes("Conserto finalizado, aguardando conclusão");
        h.setUsuario(getCurrentUser());
        h.setCreatedAt(LocalDateTime.now());
        ordemHistoricoRepository.save(h);

        return OrdemServicoResponse.fromEntity(saved);
    }

    @PreAuthorize("hasRole('GERENTE')")
    @Transactional
    public OrdemServicoResponse concluirOrdem(Long ordemId) {
        OrdemServico ordem = ordemServicoRepository.findById(ordemId)
                .orElseThrow(() -> new RuntimeException("Ordem de serviço não encontrada"));

        if (ordem.getStatus() != OrdemStatus.EM_FINALIZACAO) {
            throw new RuntimeException("Só é possível concluir quando estiver em Finalizando/EM_FINALIZACAO");
        }

        ordem.setStatus(OrdemStatus.FINALIZADA);
        ordem.setDataConclusao(LocalDateTime.now());
        ordem.setConcludedBy(getCurrentUser());

        OrdemServico saved = ordemServicoRepository.save(ordem);

        OrdemHistorico h = new OrdemHistorico();
        h.setOrdemServico(saved);
        h.setAcao("SERVICO_FINALIZADO");
        h.setDetalhes("Serviço finalizado e concluído");
        h.setUsuario(getCurrentUser());
        h.setCreatedAt(LocalDateTime.now());
        ordemHistoricoRepository.save(h);

        return OrdemServicoResponse.fromEntity(saved);
    }

    public List<OrdemServicoResponse> listarPorCliente(Long clienteId) {
        return ordemServicoRepository.findByCliente_Id(clienteId)
                .stream()
                .map(OrdemServicoResponse::fromEntity)
                .toList();
    }

    public List<OrdemServicoResponse> listarTodos() {
        return ordemServicoRepository.findAll()
                .stream()
                .map(OrdemServicoResponse::fromEntity)
                .toList();
    }

    public java.util.List<OrdemHistorico> listarHistorico(Long ordemId) {
        return ordemHistoricoRepository.findByOrdemServico_IdOrderByCreatedAtAsc(ordemId);
    }

    @PreAuthorize("hasRole('GERENTE') or @permissionService.isOrdemOwner(#ordemId)")
    @Transactional
    public OrdemHistorico adicionarHistorico(Long ordemId, String acao, String detalhes) {
        OrdemServico ordem = ordemServicoRepository.findById(ordemId)
                .orElseThrow(() -> new RuntimeException("Ordem de serviço não encontrada"));
        OrdemHistorico h = new OrdemHistorico();
        h.setOrdemServico(ordem);
        h.setAcao(acao);
        h.setDetalhes(detalhes);
        h.setUsuario(getCurrentUser());
        h.setCreatedAt(java.time.LocalDateTime.now());

        OrdemHistorico saved = ordemHistoricoRepository.save(h);
        return saved;
    }

    @PreAuthorize("hasRole('GERENTE')")
    @Transactional
    public OrdemServicoResponse criarOrdem(Long clienteId, Long veiculoId, OrdemServicoRequest payload) {
        Cliente cliente = clienteRepository.findById(clienteId)
                .orElseThrow(() -> new RuntimeException("Cliente não encontrado"));

        Veiculo veiculo = null;
        if (veiculoId != null) {
            veiculo = veiculoRepository.findById(veiculoId)
                    .orElseThrow(() -> new RuntimeException("Veículo não encontrado"));
        }

        OrdemServico ordem = new OrdemServico();
        ordem.setCliente(cliente);
        ordem.setVeiculo(veiculo);
        ordem.setNumeroOrdem(payload.getNumeroOrdem());
        ordem.setObservacoes(payload.getObservacoes());
        ordem.setDataInicio(payload.getDataInicio());
        ordem.setDataConclusao(payload.getDataConclusao());
        
        Orcamento orcamento = new Orcamento();
        orcamento.setCliente(cliente);
        orcamento.setVeiculo(veiculo);
        Orcamento savedOrcamento = orcamentoRepository.save(orcamento);

        
        ordem.setOrcamento(savedOrcamento);
        ordem.setStatus(OrdemStatus.CRIADA);

        ordem.setCreatedBy(getCurrentUser());
        OrdemServico saved = ordemServicoRepository.save(ordem);
        
        savedOrcamento.setOrdemServico(saved);
        orcamentoRepository.save(savedOrcamento);

        if (saved.getNumeroOrdem() == null || saved.getNumeroOrdem().isBlank()) {
            String generated = String.format("%09d", saved.getId());
            saved.setNumeroOrdem(generated);
            ordemServicoRepository.save(saved);
        }
        
        com.mec.mec_backend.model.OrdemHistorico h = new com.mec.mec_backend.model.OrdemHistorico();
        h.setOrdemServico(saved);
        h.setAcao("CRIADA");
        h.setDetalhes("Ordem criada pelo usuário");
        h.setUsuario(getCurrentUser());
        h.setCreatedAt(java.time.LocalDateTime.now());
        ordemHistoricoRepository.save(h);
        return OrdemServicoResponse.fromEntity(saved);
    }

    @PreAuthorize("hasRole('GERENTE')")
    @Transactional
    public OrdemServicoResponse atualizarOrdem(Long id, OrdemServicoRequest payload) {
        OrdemServico ordem = ordemServicoRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Ordem de serviço não encontrada"));

        
        if (ordem.getStatus() != OrdemStatus.EM_ANALISE && ordem.getStatus() != OrdemStatus.CRIADA) {
            throw new RuntimeException("Só é possível editar ordens com status CRIADA ou EM_ANALISE");
        }

        if (payload.getNumeroOrdem() != null) {
            ordem.setNumeroOrdem(payload.getNumeroOrdem());
        }

        if (payload.getVeiculoId() != null) {
            Veiculo veiculo = veiculoRepository.findById(payload.getVeiculoId())
                    .orElseThrow(() -> new RuntimeException("Veículo não encontrado"));
            ordem.setVeiculo(veiculo);
        }

        ordem.setDataInicio(payload.getDataInicio());
        ordem.setDataConclusao(payload.getDataConclusao());
        ordem.setObservacoes(payload.getObservacoes());

        ordem.setUpdatedBy(getCurrentUser());
        OrdemServico saved = ordemServicoRepository.save(ordem);
        return OrdemServicoResponse.fromEntity(saved);
    }

    private String getCurrentUser() {
        try {
            Authentication auth = SecurityContextHolder.getContext().getAuthentication();
            if (auth != null && auth.getName() != null) return auth.getName();
        } catch (Exception e) {
            
        }
        return "system";
    }

    @PreAuthorize("hasRole('GERENTE')")
    @Transactional
    public void excluirOrdem(Long id) {
        OrdemServico ordem = ordemServicoRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Ordem de serviço não encontrada"));
        
        ordemServicoRepository.delete(ordem);
    }

    @PreAuthorize("hasRole('GERENTE')")
    @Transactional
    public OrdemServicoResponse criarOrcamentoParaOrdem(Long ordemId) {
        OrdemServico ordem = ordemServicoRepository.findById(ordemId)
                .orElseThrow(() -> new RuntimeException("Ordem de serviço não encontrada"));

        if (ordem.getOrcamento() != null) {
            return OrdemServicoResponse.fromEntity(ordem);
        }

        Orcamento orcamento = new Orcamento();
        orcamento.setCliente(ordem.getCliente());
        orcamento.setVeiculo(ordem.getVeiculo());
        Orcamento savedOrc = orcamentoRepository.save(orcamento);

        ordem.setOrcamento(savedOrc);
        OrdemServico saved = ordemServicoRepository.save(ordem);

        savedOrc.setOrdemServico(saved);
        orcamentoRepository.save(savedOrc);

        return OrdemServicoResponse.fromEntity(saved);
    }

    @PreAuthorize("hasRole('GERENTE')")
    @Transactional
    public OrdemServicoResponse submeterOrdem(Long ordemId) {
        OrdemServico ordem = ordemServicoRepository.findById(ordemId)
                .orElseThrow(() -> new RuntimeException("Ordem de serviço não encontrada"));

        if (ordem.getStatus() != OrdemStatus.CRIADA) {
            throw new RuntimeException("Só é possível submeter ordens com status CRIADA");
        }

        ordem.setStatus(OrdemStatus.EM_ANALISE);
        ordem.setUpdatedBy(getCurrentUser());
        OrdemServico saved = ordemServicoRepository.save(ordem);

        com.mec.mec_backend.model.OrdemHistorico h = new com.mec.mec_backend.model.OrdemHistorico();
        h.setOrdemServico(saved);
        h.setAcao("SUBMETIDO_PARA_ANALISE");
        h.setDetalhes("Ordem submetida para análise");
        h.setUsuario(getCurrentUser());
        h.setCreatedAt(java.time.LocalDateTime.now());
        ordemHistoricoRepository.save(h);

        return OrdemServicoResponse.fromEntity(saved);
    }
}

