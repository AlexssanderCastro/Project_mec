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
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.mec.mec_backend.dto.FuncionarioRequest;
import com.mec.mec_backend.dto.FuncionarioResponse;
import com.mec.mec_backend.dto.UpdateFuncionarioRequest;
import com.mec.mec_backend.model.Role;
import com.mec.mec_backend.service.FuncionarioService;

@WebMvcTest(FuncionarioController.class)
@AutoConfigureMockMvc(addFilters = false)
class FuncionarioControllerTest {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private ObjectMapper objectMapper;

    @MockitoBean
    private FuncionarioService funcionarioService;

    @Test
    @WithMockUser(roles = "GERENTE")
    @DisplayName("GET /api/funcionarios - Listar todos os funcionários")
    void deveListarTodosFuncionarios() throws Exception {
        FuncionarioResponse func1 = new FuncionarioResponse();
        func1.setId(1L);
        func1.setNome("João Silva");
        func1.setRole(Role.MECANICO);

        FuncionarioResponse func2 = new FuncionarioResponse();
        func2.setId(2L);
        func2.setNome("Maria Santos");
        func2.setRole(Role.GERENTE);

        List<FuncionarioResponse> funcionarios = Arrays.asList(func1, func2);
        when(funcionarioService.listarFuncionarios()).thenReturn(funcionarios);

        mockMvc.perform(get("/api/funcionarios"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[0].nome").value("João Silva"))
                .andExpect(jsonPath("$[1].nome").value("Maria Santos"))
                .andExpect(jsonPath("$.length()").value(2));
    }

    @Test
    @WithMockUser(roles = "GERENTE")
    @DisplayName("POST /api/funcionarios - Cadastrar funcionário com sucesso")
    void deveCadastrarFuncionarioComSucesso() throws Exception {
        FuncionarioRequest request = new FuncionarioRequest();
        request.setUsername("carlosmendes");
        request.setPassword("Senha@123");
        request.setNome("Carlos Mendes");
        request.setEmail("carlos@test.com");
        request.setRole(Role.MECANICO);
        request.setTelefone("(11) 98765-4321");

        FuncionarioResponse response = new FuncionarioResponse();
        response.setId(3L);
        response.setNome("Carlos Mendes");
        response.setEmail("carlos@test.com");
        response.setRole(Role.MECANICO);

        when(funcionarioService.cadastrarFuncionario(any(FuncionarioRequest.class)))
                .thenReturn(response);

        mockMvc.perform(post("/api/funcionarios")
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(request)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.nome").value("Carlos Mendes"))
                .andExpect(jsonPath("$.role").value("MECANICO"));
    }

    @Test
    @WithMockUser(roles = "GERENTE")
    @DisplayName("PUT /api/funcionarios/{id} - Atualizar funcionário com sucesso")
    void deveAtualizarFuncionarioComSucesso() throws Exception {
        Long funcionarioId = 1L;
        UpdateFuncionarioRequest request = new UpdateFuncionarioRequest();
        request.setUsername("joaosilva");
        request.setEmail("joao@test.com");
        request.setNome("João Silva Atualizado");
        request.setTelefone("(11) 99999-9999");

        FuncionarioResponse response = new FuncionarioResponse();
        response.setId(funcionarioId);
        response.setNome("João Silva Atualizado");
        response.setTelefone("(11) 99999-9999");

        when(funcionarioService.atualizarFuncionario(eq(funcionarioId), any(UpdateFuncionarioRequest.class)))
                .thenReturn(response);

        mockMvc.perform(put("/api/funcionarios/{id}", funcionarioId)
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(request)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.nome").value("João Silva Atualizado"))
                .andExpect(jsonPath("$.telefone").value("(11) 99999-9999"));
    }

    @Test
    @WithMockUser(roles = "GERENTE")
    @DisplayName("DELETE /api/funcionarios/{id} - Desativar funcionário com sucesso")
    void deveDesativarFuncionarioComSucesso() throws Exception {
        Long funcionarioId = 1L;
        doNothing().when(funcionarioService).desativarFuncionario(funcionarioId);

        mockMvc.perform(delete("/api/funcionarios/{id}", funcionarioId))
                .andExpect(status().isNoContent());
    }

    @Test
    @DisplayName("POST /api/funcionarios - Falha ao cadastrar com email inválido")
    void deveFalharCadastrarComEmailInvalido() throws Exception {
        FuncionarioRequest request = new FuncionarioRequest();
        request.setUsername("teste");
        request.setPassword("Senha@123");
        request.setNome("Teste");
        request.setEmail("email-invalido");

        mockMvc.perform(post("/api/funcionarios")
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(request)))
                .andExpect(status().isBadRequest());
    }

    @Test
    @DisplayName("POST /api/funcionarios - Falha ao cadastrar sem campos obrigatórios")
    void deveFalharCadastrarSemCamposObrigatorios() throws Exception {
        FuncionarioRequest request = new FuncionarioRequest();
        request.setEmail("test@test.com");

        mockMvc.perform(post("/api/funcionarios")
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(request)))
                .andExpect(status().isBadRequest());
    }
}
