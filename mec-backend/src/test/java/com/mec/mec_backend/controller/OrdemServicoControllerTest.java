package com.mec.mec_backend.controller;

import java.util.Arrays;
import java.util.List;

import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.when;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.autoconfigure.web.servlet.WebMvcTest;
import org.springframework.http.MediaType;
import org.springframework.security.test.context.support.WithMockUser;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.test.web.servlet.MockMvc;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.mec.mec_backend.dto.OrdemServicoRequest;
import com.mec.mec_backend.dto.OrdemServicoResponse;
import com.mec.mec_backend.model.enums.OrdemStatus;
import com.mec.mec_backend.service.OrdemServicoService;

@WebMvcTest(OrdemServicoController.class)
@AutoConfigureMockMvc(addFilters = false)
class OrdemServicoControllerTest {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private ObjectMapper objectMapper;

    @MockitoBean
    private OrdemServicoService ordemServicoService;

    @Test
    @WithMockUser(roles = "GERENTE")
    @DisplayName("GET /api/ordens/{id} - Buscar ordem de serviço por ID")
    void deveBuscarOrdemPorId() throws Exception {
        OrdemServicoResponse ordem = new OrdemServicoResponse();
        ordem.setId(1L);
        ordem.setNumeroOrdem("OS-001");
        ordem.setStatus(OrdemStatus.CRIADA);

        when(ordemServicoService.buscarPorId(1L)).thenReturn(ordem);

        mockMvc.perform(get("/api/ordens/{id}", 1L))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.numeroOrdem").value("OS-001"))
                .andExpect(jsonPath("$.status").value("CRIADA"));
    }

    @Test
    @WithMockUser(roles = "GERENTE")
    @DisplayName("GET /api/ordens/cliente/{clienteId} - Listar ordens de serviço por cliente")
    void deveListarOrdensPorCliente() throws Exception {
        OrdemServicoResponse ordem1 = new OrdemServicoResponse();
        ordem1.setId(1L);
        ordem1.setNumeroOrdem("OS-001");

        OrdemServicoResponse ordem2 = new OrdemServicoResponse();
        ordem2.setId(2L);
        ordem2.setNumeroOrdem("OS-002");

        List<OrdemServicoResponse> ordens = Arrays.asList(ordem1, ordem2);
        when(ordemServicoService.listarPorCliente(1L)).thenReturn(ordens);

        mockMvc.perform(get("/api/ordens/cliente/{clienteId}", 1L))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[0].numeroOrdem").value("OS-001"))
                .andExpect(jsonPath("$[1].numeroOrdem").value("OS-002"));
    }

    @Test
    @WithMockUser(roles = "GERENTE")
    @DisplayName("GET /api/ordens - Listar todas as ordens de serviço")
    void deveListarTodasOrdens() throws Exception {
        OrdemServicoResponse ordem = new OrdemServicoResponse();
        ordem.setId(1L);
        ordem.setNumeroOrdem("OS-001");

        when(ordemServicoService.listarTodos()).thenReturn(Arrays.asList(ordem));

        mockMvc.perform(get("/api/ordens"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[0].numeroOrdem").value("OS-001"));
    }

    @Test
    @WithMockUser(roles = "CLIENTE")
    @DisplayName("GET /api/ordens/minhas - Listar minhas ordens de serviço")
    void deveListarMinhasOrdens() throws Exception {
        OrdemServicoResponse ordem = new OrdemServicoResponse();
        ordem.setId(1L);
        ordem.setNumeroOrdem("OS-001");

        when(ordemServicoService.listarMinhasParaUsuario()).thenReturn(Arrays.asList(ordem));

        mockMvc.perform(get("/api/ordens/minhas"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[0].numeroOrdem").value("OS-001"));
    }

    @Test
    @WithMockUser(roles = "GERENTE")
    @DisplayName("POST /api/ordens - Criar ordem de serviço com sucesso")
    void deveCriarOrdemComSucesso() throws Exception {
        OrdemServicoRequest request = new OrdemServicoRequest();
        request.setVeiculoId(1L);
        request.setObservacoes("Revisão geral");

        OrdemServicoResponse response = new OrdemServicoResponse();
        response.setId(1L);
        response.setNumeroOrdem("OS-001");
        response.setStatus(OrdemStatus.CRIADA);

        when(ordemServicoService.criarOrdem(eq(1L), eq(1L), any(OrdemServicoRequest.class)))
                .thenReturn(response);

        mockMvc.perform(post("/api/ordens")
                .param("clienteId", "1")
                .param("veiculoId", "1")
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(request)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.numeroOrdem").value("OS-001"))
                .andExpect(jsonPath("$.status").value("CRIADA"));
    }

    @Test
    @WithMockUser(roles = "GERENTE")
    @DisplayName("PUT /api/ordens/{id} - Atualizar ordem de serviço com sucesso")
    void deveAtualizarOrdemComSucesso() throws Exception {
        OrdemServicoRequest request = new OrdemServicoRequest();
        request.setVeiculoId(1L);
        request.setObservacoes("Observações atualizadas");

        OrdemServicoResponse response = new OrdemServicoResponse();
        response.setId(1L);
        response.setObservacoes("Observações atualizadas");

        when(ordemServicoService.atualizarOrdem(eq(1L), any(OrdemServicoRequest.class)))
                .thenReturn(response);

        mockMvc.perform(put("/api/ordens/{id}", 1L)
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(request)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.observacoes").value("Observações atualizadas"));
    }

    @Test
    @WithMockUser(roles = "GERENTE")
    @DisplayName("POST /api/ordens/{id}/cancelar - Cancelar ordem de serviço com sucesso")
    void deveCancelarOrdemComSucesso() throws Exception {
        OrdemServicoResponse response = new OrdemServicoResponse();
        response.setId(1L);
        response.setStatus(OrdemStatus.CANCELADA);

        when(ordemServicoService.cancelarOrdem(eq(1L), any())).thenReturn(response);

        mockMvc.perform(post("/api/ordens/{id}/cancelar", 1L)
                .param("motivo", "Cliente desistiu"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.status").value("CANCELADA"));
    }

    @Test
    @WithMockUser(roles = "GERENTE")
    @DisplayName("POST /api/ordens/{id}/aprovar - Aprovar e iniciar ordem de serviço")
    void deveAprovarOrdemComSucesso() throws Exception {
        OrdemServicoResponse response = new OrdemServicoResponse();
        response.setId(1L);
        response.setStatus(OrdemStatus.EM_ANDAMENTO);

        when(ordemServicoService.aprovarEIniciarOrdem(1L)).thenReturn(response);

        mockMvc.perform(post("/api/ordens/{id}/aprovar", 1L))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.status").value("EM_ANDAMENTO"));
    }

    @Test
    @WithMockUser(roles = "GERENTE")
    @DisplayName("POST /api/ordens/{id}/finalizando - Marcar ordem como finalizando")
    void deveMarcarFinalizandoComSucesso() throws Exception {
        OrdemServicoResponse response = new OrdemServicoResponse();
        response.setId(1L);
        response.setStatus(OrdemStatus.EM_FINALIZACAO);

        when(ordemServicoService.marcarFinalizando(1L)).thenReturn(response);

        mockMvc.perform(post("/api/ordens/{id}/finalizando", 1L))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.status").value("EM_FINALIZACAO"));
    }

    @Test
    @WithMockUser(roles = "GERENTE")
    @DisplayName("POST /api/ordens/{id}/concluir - Concluir ordem de serviço")
    void deveConcluirOrdemComSucesso() throws Exception {
        OrdemServicoResponse response = new OrdemServicoResponse();
        response.setId(1L);
        response.setStatus(OrdemStatus.FINALIZADA);

        when(ordemServicoService.concluirOrdem(1L)).thenReturn(response);

        mockMvc.perform(post("/api/ordens/{id}/concluir", 1L))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.status").value("FINALIZADA"));
    }
}
