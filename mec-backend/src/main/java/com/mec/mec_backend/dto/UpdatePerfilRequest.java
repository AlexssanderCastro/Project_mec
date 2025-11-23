package com.mec.mec_backend.dto;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class UpdatePerfilRequest {
    private String nome;
    private String email;
    private String telefone;
}
