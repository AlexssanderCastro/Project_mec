package com.mec.mec_backend.dto;

import java.math.BigDecimal;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class ItemOrcamentoRequest {
    private Long id;
    private Long produtoId;
    private String descricao;
    private BigDecimal valorUnitario;
    private Integer quantidade;
}

