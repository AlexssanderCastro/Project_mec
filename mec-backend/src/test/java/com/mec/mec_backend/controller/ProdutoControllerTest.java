package com.mec.mec_backend.controller;

import java.math.BigDecimal;
import java.util.Arrays;

import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.anyInt;
import static org.mockito.ArgumentMatchers.anyString;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.when;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.autoconfigure.web.servlet.WebMvcTest;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageImpl;
import org.springframework.http.MediaType;
import org.springframework.security.test.context.support.WithMockUser;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.test.web.servlet.MockMvc;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.patch;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.mec.mec_backend.dto.ProdutoRequest;
import com.mec.mec_backend.dto.ReabastecerEstoqueRequest;
import com.mec.mec_backend.model.Produto;
import com.mec.mec_backend.service.ProdutoService;

@WebMvcTest(ProdutoController.class)
@AutoConfigureMockMvc(addFilters = false)
class ProdutoControllerTest {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private ObjectMapper objectMapper;

    @MockitoBean
    private ProdutoService produtoService;

    @Test
    @WithMockUser(roles = "GERENTE")
    @DisplayName("GET /api/produtos - Listar produtos com paginação")
    void deveListarProdutosComPaginacao() throws Exception {
        Produto produto1 = new Produto();
        produto1.setId(1L);
        produto1.setNome("Produto 1");
        produto1.setCodigo("P001");
        produto1.setPrecoAtual(BigDecimal.valueOf(100.00));
        produto1.setEstoqueAtual(10);

        Produto produto2 = new Produto();
        produto2.setId(2L);
        produto2.setNome("Produto 2");
        produto2.setCodigo("P002");
        produto2.setPrecoAtual(BigDecimal.valueOf(200.00));
        produto2.setEstoqueAtual(20);

        Page<Produto> page = new PageImpl<>(Arrays.asList(produto1, produto2));
        when(produtoService.listarProdutosComPaginacao(any(), anyInt(), anyInt(), anyString(), anyString()))
                .thenReturn(page);

        mockMvc.perform(get("/api/produtos")
                .param("page", "0")
                .param("size", "10")
                .param("sortBy", "id")
                .param("sortDir", "DESC"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.content[0].nome").value("Produto 1"))
                .andExpect(jsonPath("$.content[1].nome").value("Produto 2"));
    }

    @Test
    @WithMockUser(roles = "GERENTE")
    @DisplayName("GET /api/produtos/{id} - Buscar produto por ID")
    void deveBuscarProdutoPorId() throws Exception {
        Produto produto = new Produto();
        produto.setId(1L);
        produto.setNome("Produto Teste");
        produto.setCodigo("P001");
        produto.setPrecoAtual(BigDecimal.valueOf(150.00));

        when(produtoService.buscarPorId(1L)).thenReturn(produto);

        mockMvc.perform(get("/api/produtos/{id}", 1L))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.nome").value("Produto Teste"))
                .andExpect(jsonPath("$.codigo").value("P001"));
    }

    @Test
    @WithMockUser(roles = "GERENTE")
    @DisplayName("POST /api/produtos - Cadastrar produto com sucesso")
    void deveCadastrarProdutoComSucesso() throws Exception {
        ProdutoRequest request = new ProdutoRequest();
        request.setNome("Novo Produto");
        request.setCodigo("P003");
        request.setPrecoAtual(BigDecimal.valueOf(250.00));
        request.setEstoqueAtual(50);

        Produto produtoSalvo = new Produto();
        produtoSalvo.setId(3L);
        produtoSalvo.setNome("Novo Produto");
        produtoSalvo.setCodigo("P003");
        produtoSalvo.setPrecoAtual(BigDecimal.valueOf(250.00));

        when(produtoService.cadastrarProduto(any(ProdutoRequest.class))).thenReturn(produtoSalvo);

        mockMvc.perform(post("/api/produtos")
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(request)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.nome").value("Novo Produto"))
                .andExpect(jsonPath("$.codigo").value("P003"));
    }

    @Test
    @WithMockUser(roles = "GERENTE")
    @DisplayName("PUT /api/produtos/{id} - Atualizar produto com sucesso")
    void deveAtualizarProdutoComSucesso() throws Exception {
        Long produtoId = 1L;
        ProdutoRequest request = new ProdutoRequest();
        request.setNome("Produto Atualizado");
        request.setCodigo("P001");
        request.setPrecoAtual(BigDecimal.valueOf(300.00));
        request.setEstoqueAtual(100);

        Produto produtoAtualizado = new Produto();
        produtoAtualizado.setId(produtoId);
        produtoAtualizado.setNome("Produto Atualizado");
        produtoAtualizado.setPrecoAtual(BigDecimal.valueOf(300.00));

        when(produtoService.atualizarProduto(eq(produtoId), any(ProdutoRequest.class)))
                .thenReturn(produtoAtualizado);

        mockMvc.perform(put("/api/produtos/{id}", produtoId)
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(request)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.nome").value("Produto Atualizado"));
    }

    @Test
    @WithMockUser(roles = "GERENTE")
    @DisplayName("PATCH /api/produtos/{id}/reabastecer - Reabastecer estoque com sucesso")
    void deveReabastecerEstoqueComSucesso() throws Exception {
        Long produtoId = 1L;
        ReabastecerEstoqueRequest request = new ReabastecerEstoqueRequest();
        request.setQuantidade(100);

        Produto produto = new Produto();
        produto.setId(produtoId);
        produto.setEstoqueAtual(150);

        when(produtoService.reabastecerEstoque(eq(produtoId), eq(100)))
                .thenReturn(produto);

        mockMvc.perform(patch("/api/produtos/{id}/reabastecer", produtoId)
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(request)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.estoqueAtual").value(150));
    }

    @Test
    @DisplayName("POST /api/produtos - Falha ao cadastrar produto sem código (campo obrigatório)")
    void deveFalharCadastrarProdutoComCodigoInvalido() throws Exception {
        ProdutoRequest request = new ProdutoRequest();
        request.setNome("Produto Teste");
        request.setPrecoAtual(BigDecimal.valueOf(100.00));

        mockMvc.perform(post("/api/produtos")
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(request)))
                .andExpect(status().isBadRequest());
    }
}
