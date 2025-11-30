package com.mec.mec_backend.dto;

import java.time.LocalDateTime;

import com.mec.mec_backend.model.enums.AgendamentoStatus;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class AgendamentoResponse {
    private Long id;
    private Long clienteId;
    private String clienteNome;
    private String clienteEmail;
    private Long veiculoId;
    private String veiculoPlaca;
    private String veiculoMarca;
    private String veiculoModelo;
    private String tipoServico;
    private LocalDateTime dataAgendada;
    private AgendamentoStatus status;
}
