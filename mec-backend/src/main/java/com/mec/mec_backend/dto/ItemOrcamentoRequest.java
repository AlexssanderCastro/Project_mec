package com.mec.mec_backend.dto;

import java.math.BigDecimal;

import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class ItemOrcamentoRequest {
    private Long id;
    private Long produtoId;
    
    @NotBlank(message = "A descrição é obrigatória")
    @Size(min = 3, max = 1000, message = "A descrição deve ter entre 3 e 1000 caracteres")
    private String descricao;
    
    @NotNull(message = "O valor unitário é obrigatório")
    @DecimalMin(value = "0.01", message = "O valor unitário deve ser maior que zero")
    private BigDecimal valorUnitario;
    
    @NotNull(message = "A quantidade é obrigatória")
    @Min(value = 1, message = "A quantidade deve ser no mínimo 1")
    private Integer quantidade;
}

