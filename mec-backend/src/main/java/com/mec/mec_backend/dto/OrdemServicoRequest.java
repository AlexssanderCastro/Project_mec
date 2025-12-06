package com.mec.mec_backend.dto;

import java.time.LocalDateTime;

import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class OrdemServicoRequest {
    @Size(max = 50, message = "O número da ordem deve ter no máximo 50 caracteres")
    private String numeroOrdem;
    
    @NotNull(message = "O veículo é obrigatório")
    private Long veiculoId;
    
    private LocalDateTime dataInicio;
    private LocalDateTime dataConclusao;
    
    @Size(max = 5000, message = "As observações devem ter no máximo 5000 caracteres")
    private String observacoes;
}

