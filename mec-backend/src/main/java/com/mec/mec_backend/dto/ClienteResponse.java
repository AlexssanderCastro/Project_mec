package com.mec.mec_backend.dto;

import com.mec.mec_backend.model.Cliente;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class ClienteResponse {
    private Long id;
    private String nome;
    private String email;
    private String telefone;
    
    public static ClienteResponse fromEntity(Cliente cliente) {
        ClienteResponse response = new ClienteResponse();
        response.setId(cliente.getId());
        response.setNome(cliente.getUsuario().getNome());
        response.setEmail(cliente.getUsuario().getEmail());
        response.setTelefone(cliente.getUsuario().getTelefone());
        return response;
    }
}
