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
import com.mec.mec_backend.model.OrdemServico;
import com.mec.mec_backend.model.OrdemStatus;
import com.mec.mec_backend.model.Veiculo;
import com.mec.mec_backend.repository.ClienteRepository;
import com.mec.mec_backend.repository.OrdemServicoRepository;
import com.mec.mec_backend.repository.VeiculoRepository;

import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class OrdemServicoService {

    private final OrdemServicoRepository ordemServicoRepository;
    private final ClienteRepository clienteRepository;
    private final VeiculoRepository veiculoRepository;
    private final com.mec.mec_backend.repository.OrcamentoRepository orcamentoRepository;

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
        return OrdemServicoResponse.fromEntity(saved);
    }

    public List<OrdemServicoResponse> listarPorCliente(Long clienteId) {
        return ordemServicoRepository.findByCliente_Id(clienteId)
                .stream()
                .map(OrdemServicoResponse::fromEntity)
                .toList();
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
        
        com.mec.mec_backend.model.Orcamento orcamento = new com.mec.mec_backend.model.Orcamento();
        orcamento.setCliente(cliente);
        orcamento.setVeiculo(veiculo);
        com.mec.mec_backend.model.Orcamento savedOrcamento = orcamentoRepository.save(orcamento);

        
        ordem.setOrcamento(savedOrcamento);
        
        ordem.setStatus(OrdemStatus.EM_ANALISE);

        
        ordem.setCreatedBy(getCurrentUser());
        OrdemServico saved = ordemServicoRepository.save(ordem);
        
        savedOrcamento.setOrdemServico(saved);
        return OrdemServicoResponse.fromEntity(saved);
    }

    @PreAuthorize("hasRole('GERENTE')")
    @Transactional
    public OrdemServicoResponse atualizarOrdem(Long id, OrdemServicoRequest payload) {
        OrdemServico ordem = ordemServicoRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Ordem de serviço não encontrada"));

        
        if (ordem.getStatus() != OrdemStatus.EM_ANALISE) {
            throw new RuntimeException("Só é possível editar ordens com status EM_ANALISE");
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
}

