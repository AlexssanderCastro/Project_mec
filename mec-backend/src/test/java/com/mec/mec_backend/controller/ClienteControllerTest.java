package com.mec.mec_backend.controller;

import java.util.Arrays;
import java.util.List;

import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.doNothing;
import static org.mockito.Mockito.when;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.autoconfigure.web.servlet.WebMvcTest;
import org.springframework.http.MediaType;
import org.springframework.security.test.context.support.WithMockUser;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.test.web.servlet.MockMvc;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.delete;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.mec.mec_backend.dto.ClienteResponse;
import com.mec.mec_backend.dto.UpdateClienteRequest;
import com.mec.mec_backend.service.ClienteService;

@WebMvcTest(ClienteController.class)
@AutoConfigureMockMvc(addFilters = false)
class ClienteControllerTest {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private ObjectMapper objectMapper;

    @MockitoBean
    private ClienteService clienteService;

    @Test
    @WithMockUser(roles = "GERENTE")
    @DisplayName("GET /api/clientes - Listar todos os clientes com permissão GERENTE")
    void deveListarTodosClientesComPermissaoGerente() throws Exception {
        ClienteResponse cliente1 = new ClienteResponse();
        cliente1.setId(1L);
        cliente1.setNome("Cliente 1");
        cliente1.setEmail("cliente1@test.com");

        ClienteResponse cliente2 = new ClienteResponse();
        cliente2.setId(2L);
        cliente2.setNome("Cliente 2");
        cliente2.setEmail("cliente2@test.com");

        List<ClienteResponse> clientes = Arrays.asList(cliente1, cliente2);
        when(clienteService.listarClientes()).thenReturn(clientes);

        mockMvc.perform(get("/api/clientes"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[0].nome").value("Cliente 1"))
                .andExpect(jsonPath("$[1].nome").value("Cliente 2"))
                .andExpect(jsonPath("$.length()").value(2));
    }

    @Test
    @WithMockUser(roles = "GERENTE")
    @DisplayName("GET /api/clientes?q={query} - Listar clientes por busca")
    void deveListarClientesPorBusca() throws Exception {
        ClienteResponse cliente = new ClienteResponse();
        cliente.setId(1L);
        cliente.setNome("João Silva");
        cliente.setEmail("joao@test.com");

        when(clienteService.listarClientes("João")).thenReturn(Arrays.asList(cliente));

        mockMvc.perform(get("/api/clientes").param("q", "João"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[0].nome").value("João Silva"))
                .andExpect(jsonPath("$.length()").value(1));
    }

    @Test
    @WithMockUser(roles = "GERENTE")
    @DisplayName("PUT /api/clientes/{id} - Atualizar cliente com permissão GERENTE")
    void deveAtualizarClienteComPermissaoGerente() throws Exception {
        Long clienteId = 1L;
        UpdateClienteRequest request = new UpdateClienteRequest();
        request.setUsername("clienteatualizado");
        request.setEmail("cliente@test.com");
        request.setNome("Cliente Atualizado");
        request.setTelefone("(11) 99999-9999");

        ClienteResponse response = new ClienteResponse();
        response.setId(clienteId);
        response.setNome("Cliente Atualizado");
        response.setTelefone("(11) 99999-9999");

        when(clienteService.atualizarCliente(eq(clienteId), any(UpdateClienteRequest.class)))
                .thenReturn(response);

        mockMvc.perform(put("/api/clientes/{id}", clienteId)
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(request)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.nome").value("Cliente Atualizado"))
                .andExpect(jsonPath("$.telefone").value("(11) 99999-9999"));
    }

    @Test
    @WithMockUser(roles = "GERENTE")
    @DisplayName("DELETE /api/clientes/{id} - Desativar cliente com permissão GERENTE")
    void deveDesativarClienteComPermissaoGerente() throws Exception {
        Long clienteId = 1L;
        doNothing().when(clienteService).desativarCliente(clienteId);

        mockMvc.perform(delete("/api/clientes/{id}", clienteId))
                .andExpect(status().isNoContent());
    }

    @Test
    @DisplayName("PUT /api/clientes/{id} - Falha ao atualizar com email inválido")
    void deveFalharAtualizarComEmailInvalido() throws Exception {
        UpdateClienteRequest request = new UpdateClienteRequest();
        request.setUsername("testuser");
        request.setNome("Test User");
        request.setEmail("email-invalido");

        mockMvc.perform(put("/api/clientes/{id}", 1L)
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(request)))
                .andExpect(status().isBadRequest());
    }
}
