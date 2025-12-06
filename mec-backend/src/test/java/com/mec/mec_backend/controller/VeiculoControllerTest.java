package com.mec.mec_backend.controller;

import java.util.List;

import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.verify;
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
import com.mec.mec_backend.dto.VeiculoRequest;
import com.mec.mec_backend.dto.VeiculoResponse;
import com.mec.mec_backend.service.VeiculoService;

@WebMvcTest(VeiculoController.class)
@AutoConfigureMockMvc(addFilters = false)
class VeiculoControllerTest {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private ObjectMapper objectMapper;

    @MockitoBean
    private VeiculoService veiculoService;

    @Test
    @WithMockUser(roles = "GERENTE")
    @DisplayName("GET /api/veiculos/{id} - Buscar veículo por ID com usuário GERENTE")
    void deveBuscarVeiculoPorId() throws Exception {
        VeiculoResponse response = new VeiculoResponse();
        response.setId(1L);
        response.setPlaca("ABC1B34");
        response.setMarca("Toyota");
        response.setModelo("Corolla");
        response.setAno(2022);

        when(veiculoService.buscarVeiculoPorId(1L)).thenReturn(response);

        mockMvc.perform(get("/api/veiculos/{id}", 1L))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.placa").value("ABC1B34"))
                .andExpect(jsonPath("$.marca").value("Toyota"))
                .andExpect(jsonPath("$.modelo").value("Corolla"))
                .andExpect(jsonPath("$.ano").value(2022));
        
        verify(veiculoService).buscarVeiculoPorId(1L);
    }

    @Test
    @WithMockUser(roles = "CLIENTE")
    @DisplayName("GET /api/veiculos/meus - Listar meus veículos como CLIENTE")
    void deveListarMeusVeiculos() throws Exception {
        VeiculoResponse response = new VeiculoResponse();
        response.setId(1L);
        response.setPlaca("ABC1234");
        response.setMarca("Toyota");
        response.setModelo("Corolla");
        response.setAno(2022);
        
        when(veiculoService.listarMeusVeiculosParaUsuarioAtual()).thenReturn(List.of(response));

        mockMvc.perform(get("/api/veiculos/meus"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[0].placa").value("ABC1234"))
                .andExpect(jsonPath("$[0].marca").value("Toyota"))
                .andExpect(jsonPath("$[0].modelo").value("Corolla"));
        
        verify(veiculoService).listarMeusVeiculosParaUsuarioAtual();
    }

    @Test
    @WithMockUser(roles = "GERENTE")
    @DisplayName("POST /api/veiculos - Falha ao cadastrar veículo com placa inválida")
    void deveFalharCadastrarVeiculoComPlacaInvalida() throws Exception {
        VeiculoRequest request = new VeiculoRequest();
        request.setPlaca("");
        request.setMarca("Toyota");
        request.setModelo("Corolla");
        request.setAno(2022);

        mockMvc.perform(post("/api/veiculos")
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(request)))
                .andExpect(status().isBadRequest());
    }

    @Test
    @WithMockUser(roles = "CLIENTE")
    @DisplayName("POST /api/veiculos - Cadastrar veículo válido com usuário CLIENTE")
    void deveCadastrarVeiculoValido() throws Exception {
        VeiculoRequest request = new VeiculoRequest();
        request.setPlaca("XYZ5678");
        request.setMarca("Honda");
        request.setModelo("Civic");
        request.setAno(2023);
        request.setClienteId(1L);

        VeiculoResponse responseSalvo = new VeiculoResponse();
        responseSalvo.setId(2L);
        responseSalvo.setPlaca("XYZ5678");
        responseSalvo.setMarca("Honda");
        responseSalvo.setModelo("Civic");
        responseSalvo.setAno(2023);

        when(veiculoService.cadastrarVeiculoParaUsuarioAtual(any(VeiculoRequest.class))).thenReturn(responseSalvo);

        mockMvc.perform(post("/api/veiculos")
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(request)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.placa").value("XYZ5678"))
                .andExpect(jsonPath("$.marca").value("Honda"));

        verify(veiculoService).cadastrarVeiculoParaUsuarioAtual(any(VeiculoRequest.class));
    }
}
