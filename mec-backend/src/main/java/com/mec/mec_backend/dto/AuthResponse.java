package com.mec.mec_backend.dto;

import com.mec.mec_backend.model.Role;

import lombok.AllArgsConstructor;
import lombok.Data;

@Data
@AllArgsConstructor
public class AuthResponse {
    private String token;
    private String type = "Bearer";
    private Long id;
    private String username;
    private String nome;
    private String email;
    private String telefone;
    private Role role;

    public AuthResponse(String token, Long id, String username, String nome, String email, Role role) {
        this.token = token;
        this.id = id;
        this.username = username;
        this.nome = nome;
        this.email = email;
        this.telefone = null;
        this.role = role;
    }

    public AuthResponse(String token, Long id, String username, String nome, String email, String telefone, Role role) {
        this.token = token;
        this.id = id;
        this.username = username;
        this.nome = nome;
        this.email = email;
        this.telefone = telefone;
        this.role = role;
    }
}
