package com.mec.mec_backend.dto;

import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class VeiculoRequest {
    private Long clienteId;

    @NotBlank(message = "Placa é obrigatória")
    @Size(min = 7, max = 8, message = "Placa inválida")
    @Pattern(regexp = "^(?:[A-Z]{3}-?\\d{4}|[A-Z]{3}-?[0-9][A-Z][0-9]{2})$", message = "Placa inválida")
    private String placa;

    @NotBlank(message = "Marca é obrigatória")
    @Size(max = 50, message = "Marca inválida")
    private String marca;

    @NotBlank(message = "Modelo é obrigatório")
    @Size(max = 50, message = "Modelo inválido")
    private String modelo;

    @NotNull(message = "Ano é obrigatório")
    @Min(value = 1900, message = "Ano inválido")
    @Max(value = 2100, message = "Ano inválido")
    private Integer ano;

    @Size(max = 30, message = "Cor inválida")
    private String cor;

    @Size(max = 4, message = "Ano modelo inválido")
    private String anoModelo;

    @Size(max = 1000, message = "Observações muito longas")
    private String observacoes;
}
