package com.mec.mec_backend.dto;

import java.time.LocalDateTime;

import com.mec.mec_backend.model.Funcionario;
import com.mec.mec_backend.model.Role;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class FuncionarioResponse {
    private Long id;
    private Long usuarioId;
    private String username;
    private String nome;
    private String email;
    private String telefone;
    private Role role;
    private Double salario;
    private LocalDateTime dataAdmissao;
    private Boolean ativo;
    private LocalDateTime dataCadastro;

    public static FuncionarioResponse fromFuncionario(Funcionario funcionario) {
        FuncionarioResponse response = new FuncionarioResponse();
        response.setId(funcionario.getId());
        response.setUsuarioId(funcionario.getUsuario().getId());
        response.setUsername(funcionario.getUsuario().getUsername());
        response.setNome(funcionario.getNome());
        response.setEmail(funcionario.getEmail());
        response.setTelefone(funcionario.getTelefone());
        response.setRole(funcionario.getUsuario().getRole());
        response.setSalario(funcionario.getSalario());
        response.setDataAdmissao(funcionario.getDataAdmissao());
        response.setAtivo(funcionario.getUsuario().getAtivo());
        response.setDataCadastro(funcionario.getDataCadastro());
        return response;
    }
}
