package com.mec.mec_backend.repository;

import java.time.LocalDateTime;

import org.springframework.data.jpa.repository.JpaRepository;

import com.mec.mec_backend.model.Agendamento;
import com.mec.mec_backend.model.enums.AgendamentoStatus;

public interface AgendamentoRepository extends JpaRepository<Agendamento, Long> {

    long countByDataAgendadaBetween(LocalDateTime start, LocalDateTime end);

    long countByDataAgendadaBetweenAndStatus(LocalDateTime start, LocalDateTime end, AgendamentoStatus status);

    java.util.List<Agendamento> findByClienteId(Long clienteId);

    java.util.List<Agendamento> findByDataAgendadaBetween(LocalDateTime start, LocalDateTime end);
    org.springframework.data.domain.Page<Agendamento> findByDataAgendadaBetween(LocalDateTime start, LocalDateTime end, org.springframework.data.domain.Pageable pageable);
    org.springframework.data.domain.Page<Agendamento> findByDataAgendadaBetweenAndClienteId(LocalDateTime start, LocalDateTime end, Long clienteId, org.springframework.data.domain.Pageable pageable);
}

