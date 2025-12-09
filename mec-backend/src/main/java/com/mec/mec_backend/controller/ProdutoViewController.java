package com.mec.mec_backend.controller;

import org.springframework.data.domain.Page;
import org.springframework.stereotype.Controller;
import org.springframework.ui.Model;
import org.springframework.validation.BindingResult;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.servlet.mvc.support.RedirectAttributes;

import com.mec.mec_backend.dto.ProdutoRequest;
import com.mec.mec_backend.model.Produto;
import com.mec.mec_backend.service.ProdutoService;

import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;

@Controller
@RequestMapping("/produtos")
@RequiredArgsConstructor
public class ProdutoViewController {
    
    private final ProdutoService produtoService;
    
    /**
     * Página de listagem de produtos com paginação
     * Acesse em: http://localhost:8081/produtos
     */
    @GetMapping
    public String listarProdutos(
            @RequestParam(required = false) String search,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size,
            @RequestParam(defaultValue = "id") String sortBy,
            @RequestParam(defaultValue = "DESC") String sortDir,
            Model model) {
        
        Page<Produto> produtos = produtoService.listarProdutosComPaginacao(search, page, size, sortBy, sortDir);
        
        model.addAttribute("produtos", produtos);
        model.addAttribute("search", search);
        model.addAttribute("currentPage", page);
        model.addAttribute("totalPages", produtos.getTotalPages());
        model.addAttribute("sortBy", sortBy);
        model.addAttribute("sortDir", sortDir);
        
        return "produtos/lista";
    }
    
    /**
     * Página de detalhes do produto
     */
    @GetMapping("/{id}")
    public String detalhes(@PathVariable Long id, Model model) {
        model.addAttribute("produto", produtoService.buscarPorId(id));
        return "produtos/detalhes";
    }
    
    /**
     * Formulário de cadastro de produto
     */
    @GetMapping("/novo")
    public String novoForm(Model model) {
        model.addAttribute("produto", new ProdutoRequest());
        return "produtos/form";
    }
    
    /**
     * Processa cadastro de produto
     */
    @PostMapping("/novo")
    public String cadastrar(@Valid ProdutoRequest produto, BindingResult result, 
                           RedirectAttributes redirectAttributes, Model model) {
        if (result.hasErrors()) {
            model.addAttribute("produto", produto);
            return "produtos/form";
        }
        
        try {
            produtoService.cadastrarProduto(produto);
            redirectAttributes.addFlashAttribute("sucesso", "Produto cadastrado com sucesso!");
            return "redirect:/produtos";
        } catch (Exception e) {
            model.addAttribute("erro", e.getMessage());
            model.addAttribute("produto", produto);
            return "produtos/form";
        }
    }
    
    /**
     * Formulário de edição de produto
     */
    @GetMapping("/{id}/editar")
    public String editarForm(@PathVariable Long id, Model model) {
        Produto produto = produtoService.buscarPorId(id);
        
        ProdutoRequest request = new ProdutoRequest();
        request.setNome(produto.getNome());
        request.setCodigo(produto.getCodigo());
        request.setDescricao(produto.getDescricao());
        request.setPrecoAtual(produto.getPrecoAtual());
        request.setEstoqueAtual(produto.getEstoqueAtual());
        
        model.addAttribute("produto", request);
        model.addAttribute("id", id);
        return "produtos/form";
    }
    
    /**
     * Processa atualização de produto
     */
    @PostMapping("/{id}/editar")
    public String atualizar(@PathVariable Long id, @Valid ProdutoRequest produto, 
                           BindingResult result, RedirectAttributes redirectAttributes, Model model) {
        if (result.hasErrors()) {
            model.addAttribute("produto", produto);
            model.addAttribute("id", id);
            return "produtos/form";
        }
        
        try {
            produtoService.atualizarProduto(id, produto);
            redirectAttributes.addFlashAttribute("sucesso", "Produto atualizado com sucesso!");
            return "redirect:/produtos";
        } catch (Exception e) {
            model.addAttribute("erro", e.getMessage());
            model.addAttribute("produto", produto);
            model.addAttribute("id", id);
            return "produtos/form";
        }
    }
    
    /**
     * Exclui um produto
     */
    @PostMapping("/{id}/excluir")
    public String excluir(@PathVariable Long id, RedirectAttributes redirectAttributes) {
        try {
            produtoService.excluirProduto(id);
            redirectAttributes.addFlashAttribute("sucesso", "Produto excluído com sucesso!");
        } catch (Exception e) {
            redirectAttributes.addFlashAttribute("erro", "Erro ao excluir produto: " + e.getMessage());
        }
        return "redirect:/produtos";
    }
    
    /**
     * Formulário de reabastecer estoque
     */
    @GetMapping("/{id}/reabastecer")
    public String reabastecerForm(@PathVariable Long id, Model model) {
        model.addAttribute("produto", produtoService.buscarPorId(id));
        return "produtos/reabastecer";
    }
    
    /**
     * Processa reabastecer estoque
     */
    @PostMapping("/{id}/reabastecer")
    public String reabastecer(@PathVariable Long id, @RequestParam Integer quantidade, 
                              RedirectAttributes redirectAttributes) {
        try {
            produtoService.reabastecerEstoque(id, quantidade);
            redirectAttributes.addFlashAttribute("sucesso", "Estoque reabastecido com sucesso!");
        } catch (Exception e) {
            redirectAttributes.addFlashAttribute("erro", "Erro ao reabastecer: " + e.getMessage());
        }
        return "redirect:/produtos/" + id;
    }
}
