package com.mec.mec_backend.dto;

import java.time.LocalDateTime;

import jakarta.validation.constraints.Future;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class AgendamentoRequest {
    private Long clienteId;
    
    @NotNull(message = "O veículo é obrigatório")
    private Long veiculoId;
    
    @NotBlank(message = "O tipo de serviço é obrigatório")
    @Size(min = 3, max = 100, message = "O tipo de serviço deve ter entre 3 e 100 caracteres")
    private String tipoServico;
    
    @NotNull(message = "A data do agendamento é obrigatória")
    @Future(message = "A data do agendamento deve ser futura")
    private LocalDateTime dataAgendada;
}
