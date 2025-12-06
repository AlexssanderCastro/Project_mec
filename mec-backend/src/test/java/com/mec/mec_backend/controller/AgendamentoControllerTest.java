package com.mec.mec_backend.controller;

import java.time.LocalDateTime;
import java.util.Arrays;
import java.util.List;

import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import static org.mockito.ArgumentMatchers.any;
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
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.mec.mec_backend.dto.AgendamentoRequest;
import com.mec.mec_backend.dto.AgendamentoResponse;
import com.mec.mec_backend.model.enums.AgendamentoStatus;
import com.mec.mec_backend.service.AgendamentoService;

@WebMvcTest(AgendamentoController.class)
@AutoConfigureMockMvc(addFilters = false)
class AgendamentoControllerTest {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private ObjectMapper objectMapper;

    @MockitoBean
    private AgendamentoService agendamentoService;

    @Test
    @WithMockUser(roles = "GERENTE")
    @DisplayName("GET /api/agendamentos/{id} - Buscar agendamento por ID")
    void deveBuscarAgendamentoPorId() throws Exception {
        AgendamentoResponse response = new AgendamentoResponse();
        response.setId(1L);
        response.setTipoServico("Revisão");
        response.setStatus(AgendamentoStatus.AGENDADO);

        when(agendamentoService.buscarPorId(1L)).thenReturn(response);

        mockMvc.perform(get("/api/agendamentos/{id}", 1L))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.tipoServico").value("Revisão"))
                .andExpect(jsonPath("$.status").value("AGENDADO"));
    }

    @Test
    @WithMockUser(roles = "CLIENTE")
    @DisplayName("GET /api/agendamentos/minhas - Listar meus agendamentos")
    void deveListarMeusAgendamentos() throws Exception {
        AgendamentoResponse agendamento1 = new AgendamentoResponse();
        agendamento1.setId(1L);
        agendamento1.setTipoServico("Troca de óleo");
        agendamento1.setStatus(AgendamentoStatus.AGENDADO);

        AgendamentoResponse agendamento2 = new AgendamentoResponse();
        agendamento2.setId(2L);
        agendamento2.setTipoServico("Balanceamento");
        agendamento2.setStatus(AgendamentoStatus.FINALIZADO);

        List<AgendamentoResponse> agendamentos = Arrays.asList(agendamento1, agendamento2);
        when(agendamentoService.listarMinhasParaUsuario()).thenReturn(agendamentos);

        mockMvc.perform(get("/api/agendamentos/minhas"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[0].tipoServico").value("Troca de óleo"))
                .andExpect(jsonPath("$[1].tipoServico").value("Balanceamento"));
    }

    @Test
    @WithMockUser(roles = "CLIENTE")
    @DisplayName("POST /api/agendamentos - Criar agendamento para cliente")
    void deveCriarAgendamentoParaCliente() throws Exception {
        AgendamentoRequest request = new AgendamentoRequest();
        request.setTipoServico("Manutenção preventiva");
        request.setVeiculoId(1L);
        request.setDataAgendada(LocalDateTime.now().plusDays(2));
        AgendamentoResponse response = new AgendamentoResponse();
        response.setId(1L);
        response.setTipoServico("Manutenção preventiva");
        response.setStatus(AgendamentoStatus.AGENDADO);

        when(agendamentoService.createForClientAsCurrentUser(any(AgendamentoRequest.class)))
                .thenReturn(response);

        mockMvc.perform(post("/api/agendamentos")
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(request)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.tipoServico").value("Manutenção preventiva"))
                .andExpect(jsonPath("$.status").value("AGENDADO"));
    }

    @Test
    @WithMockUser(roles = "GERENTE")
    @DisplayName("POST /api/agendamentos/manager - Criar agendamento para gerente")
    void deveCriarAgendamentoParaGerente() throws Exception {
        AgendamentoRequest request = new AgendamentoRequest();
        request.setTipoServico("Revisão completa");
        request.setVeiculoId(1L);
        request.setClienteId(1L);
        request.setDataAgendada(LocalDateTime.now().plusDays(3));
        AgendamentoResponse response = new AgendamentoResponse();
        response.setId(2L);
        response.setTipoServico("Revisão completa");
        response.setStatus(AgendamentoStatus.AGENDADO);

        when(agendamentoService.createForManager(any(AgendamentoRequest.class)))
                .thenReturn(response);

        mockMvc.perform(post("/api/agendamentos/manager")
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(request)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.tipoServico").value("Revisão completa"))
                .andExpect(jsonPath("$.status").value("AGENDADO"));
    }

    @Test
    @DisplayName("POST /api/agendamentos - Falha ao criar agendamento sem campos obrigatórios")
    void deveFalharCriarAgendamentoSemCamposObrigatorios() throws Exception {
        AgendamentoRequest request = new AgendamentoRequest();

        mockMvc.perform(post("/api/agendamentos")
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(request)))
                .andExpect(status().isBadRequest());
    }

    @Test
    @WithMockUser(roles = "GERENTE")
    @DisplayName("POST /api/agendamentos/{id}/cancel - Cancelar agendamento")
    void deveCancelarAgendamento() throws Exception {
        AgendamentoResponse response = new AgendamentoResponse();
        response.setId(1L);
        response.setStatus(AgendamentoStatus.CANCELADO);

        when(agendamentoService.cancelAgendamentoAsCurrentUser(1L)).thenReturn(response);

        mockMvc.perform(post("/api/agendamentos/{id}/cancel", 1L))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.status").value("CANCELADO"));
    }

    @Test
    @WithMockUser(roles = "GERENTE")
    @DisplayName("POST /api/agendamentos/{id}/finalize - Finalizar agendamento")
    void deveFinalizarAgendamento() throws Exception {
        AgendamentoResponse response = new AgendamentoResponse();
        response.setId(1L);
        response.setStatus(AgendamentoStatus.FINALIZADO);

        when(agendamentoService.finalizeAgendamento(1L)).thenReturn(response);

        mockMvc.perform(post("/api/agendamentos/{id}/finalize", 1L))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.status").value("FINALIZADO"));
    }
}
