package com.mec.mec_backend.dto;

import java.time.LocalDateTime;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class OrdemServicoRequest {
    private String numeroOrdem;
    private Long veiculoId;
    private LocalDateTime dataInicio;
    private LocalDateTime dataConclusao;
    private String observacoes;
}

