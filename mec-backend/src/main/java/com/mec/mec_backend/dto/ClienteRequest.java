package com.mec.mec_backend.dto;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;
import lombok.Data;

@Data
public class ClienteRequest {
    @NotBlank(message = "Username é obrigatório")
    @Size(min = 3, max = 50, message = "Username deve ter entre 3 e 50 caracteres")
    private String username;

    @NotBlank(message = "Password é obrigatório")
    @Size(min = 8, message = "Password deve ter no mínimo 8 caracteres")
        @Pattern(regexp = "^(?=.*[A-Z])(?=.*[a-z])(?=.*\\d)(?=.*[^A-Za-z0-9]).+$",
            message = "Senha deve conter ao menos uma letra maiúscula, uma letra minúscula, um número e um caractere especial")
    private String password;

    @NotBlank(message = "Nome é obrigatório")
    @Size(min = 3, message = "O nome deve ter pelo menos 3 caracteres")
    private String nome;

    @NotBlank(message = "Email é obrigatório")
    @Email(message = "Email inválido")
    private String email;

    @Size(max = 20, message = "Telefone inválido")
    private String telefone;

    @Size(max = 14, message = "CPF inválido")
    private String cpf;

    @Size(max = 200, message = "Endereço inválido")
    private String endereco;

    private String dataNascimento;
}
