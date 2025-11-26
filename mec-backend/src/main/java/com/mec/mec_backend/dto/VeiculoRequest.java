package com.mec.mec_backend.dto;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class VeiculoRequest {
    private Long clienteId;
    private String placa;
    private String marca;
    private String modelo;
    private Integer ano;
    private String cor;
    private String anoModelo;
    private String observacoes;
}
