package com.mec.mec_backend.dto;

import java.time.LocalDateTime;

import com.mec.mec_backend.model.Cliente;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class ClienteResponse {
    private Long id;
    private Long usuarioId;
    private String username;
    private String nome;
    private String email;
    private String telefone;
    private String cpf;
    private String endereco;
    private String dataNascimento;
    private Boolean ativo;
    private LocalDateTime dataCadastro;

    public static ClienteResponse fromCliente(Cliente cliente) {
        ClienteResponse response = new ClienteResponse();
        response.setId(cliente.getId());
        response.setUsuarioId(cliente.getUsuario().getId());
        response.setUsername(cliente.getUsuario().getUsername());
        response.setNome(cliente.getNome());
        response.setEmail(cliente.getEmail());
        response.setTelefone(cliente.getTelefone());
        response.setCpf(cliente.getCpf());
        response.setEndereco(cliente.getEndereco());
        response.setDataNascimento(cliente.getDataNascimento());
        response.setAtivo(cliente.getUsuario().getAtivo());
        response.setDataCadastro(cliente.getDataCadastro());
        return response;
    }
}
