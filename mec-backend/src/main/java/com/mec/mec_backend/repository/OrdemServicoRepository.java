package com.mec.mec_backend.repository;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import com.mec.mec_backend.model.OrdemServico;
import com.mec.mec_backend.model.enums.OrdemStatus;

@Repository
public interface OrdemServicoRepository extends JpaRepository<OrdemServico, Long> {
    OrdemServico findByNumeroOrdem(String numero);
    List<OrdemServico> findByCliente_Id(Long clienteId);
    List<OrdemServico> findByStatus(OrdemStatus status);
    boolean existsByVeiculo_Id(Long veiculoId);
}

