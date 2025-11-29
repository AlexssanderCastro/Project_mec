package com.mec.mec_backend.repository;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;

import com.mec.mec_backend.model.OrdemHistorico;

public interface OrdemHistoricoRepository extends JpaRepository<OrdemHistorico, Long> {
    List<OrdemHistorico> findByOrdemServico_IdOrderByCreatedAtAsc(Long ordemId);
}
