package com.mec.mec_backend.dto;

import java.time.LocalDateTime;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class AgendamentoRequest {
    private Long clienteId; // optional: only for manager
    private Long veiculoId;
    private String tipoServico;
    private LocalDateTime dataAgendada;
}
