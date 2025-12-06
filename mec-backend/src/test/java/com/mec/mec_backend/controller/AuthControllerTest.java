package com.mec.mec_backend.controller;

import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.when;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.autoconfigure.web.servlet.WebMvcTest;
import org.springframework.http.MediaType;
import org.springframework.security.authentication.BadCredentialsException;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.test.web.servlet.MockMvc;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.mec.mec_backend.dto.AuthResponse;
import com.mec.mec_backend.dto.ClienteRequest;
import com.mec.mec_backend.dto.LoginRequest;
import com.mec.mec_backend.model.Role;
import com.mec.mec_backend.service.AuthService;

@WebMvcTest(AuthController.class)
@AutoConfigureMockMvc(addFilters = false)
class AuthControllerTest {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private ObjectMapper objectMapper;

    @MockitoBean
    private AuthService authService;

    @Test
    @DisplayName("POST /api/auth/login - Realizar login com sucesso")
    void deveRealizarLoginComSucesso() throws Exception {
        LoginRequest request = new LoginRequest();
        request.setUsername("cliente@test.com");
        request.setPassword("senha123");

        AuthResponse response = new AuthResponse(
            "jwt-token-123",
            1L,
            "cliente@test.com",
            "Cliente Teste",
            "cliente@test.com",
            Role.CLIENTE
        );

        when(authService.login(any(LoginRequest.class))).thenReturn(response);

        mockMvc.perform(post("/api/auth/login")
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(request)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.token").value("jwt-token-123"))
                .andExpect(jsonPath("$.email").value("cliente@test.com"))
                .andExpect(jsonPath("$.role").value("CLIENTE"));
    }

    @Test
    @DisplayName("POST /api/auth/login - Falha ao realizar login com credenciais inválidas")
    void deveFalharLoginComCredenciaisInvalidas() throws Exception {
        LoginRequest request = new LoginRequest();
        request.setUsername("cliente@test.com");
        request.setPassword("senhaErrada");

        when(authService.login(any(LoginRequest.class)))
                .thenThrow(new BadCredentialsException("Credenciais inválidas"));

        mockMvc.perform(post("/api/auth/login")
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(request)))
                .andExpect(status().isUnauthorized())
                .andExpect(jsonPath("$.message").value("Usuário ou senha incorretos"));
    }

    @Test
    @DisplayName("POST /api/auth/login - Falha ao realizar login com email inválido")
    void deveFalharLoginComEmailInvalido() throws Exception {
        LoginRequest request = new LoginRequest();
        request.setUsername("");
        request.setPassword("senha123");

        mockMvc.perform(post("/api/auth/login")
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(request)))
                .andExpect(status().isBadRequest());
    }

    @Test
    @DisplayName("POST /api/auth/register - Registrar cliente com sucesso")
    void deveRegistrarClienteComSucesso() throws Exception {
        ClienteRequest request = new ClienteRequest();
        request.setUsername("novocliente");
        request.setPassword("Senha@123");
        request.setNome("Novo Cliente");
        request.setEmail("novo@test.com");
        request.setTelefone("(11) 98765-4321");
        request.setCpf("12345678901");

        AuthResponse response = new AuthResponse(
            "jwt-token-novo",
            1L,
            "novocliente",
            "Novo Cliente",
            "novo@test.com",
            "(11) 98765-4321",
            Role.CLIENTE
        );

        when(authService.registerCliente(any(ClienteRequest.class))).thenReturn(response);

        mockMvc.perform(post("/api/auth/register")
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(request)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.token").value("jwt-token-novo"))
                .andExpect(jsonPath("$.email").value("novo@test.com"))
                .andExpect(jsonPath("$.nome").value("Novo Cliente"));
    }

    @Test
    @DisplayName("POST /api/auth/register - Falha ao registrar com email inválido")
    void deveFalharRegistroComEmailInvalido() throws Exception {
        ClienteRequest request = new ClienteRequest();
        request.setUsername("novocliente");
        request.setPassword("Senha@123");
        request.setNome("Novo Cliente");
        request.setEmail("email-invalido");
        request.setTelefone("(11) 98765-4321");

        mockMvc.perform(post("/api/auth/register")
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(request)))
                .andExpect(status().isBadRequest());
    }

    @Test
    @DisplayName("POST /api/auth/register - Falha ao registrar sem campos obrigatórios")
    void deveFalharRegistroComCamposObrigatoriosVazios() throws Exception {
        ClienteRequest request = new ClienteRequest();
        request.setEmail("novo@test.com");

        mockMvc.perform(post("/api/auth/register")
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(request)))
                .andExpect(status().isBadRequest());
    }
}
