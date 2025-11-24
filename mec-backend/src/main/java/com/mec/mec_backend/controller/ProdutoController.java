package com.mec.mec_backend.controller;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import com.mec.mec_backend.dto.ProdutoRequest;
import com.mec.mec_backend.dto.ReabastecerEstoqueRequest;
import com.mec.mec_backend.model.Produto;
import com.mec.mec_backend.service.ProdutoService;

import lombok.RequiredArgsConstructor;

@RestController
@RequestMapping("/api/produtos")
@RequiredArgsConstructor
@CrossOrigin(origins = "*")
public class ProdutoController {
    
    private final ProdutoService produtoService;
    
    @GetMapping
    @PreAuthorize("hasRole('GERENTE')")
    public ResponseEntity<Page<Produto>> listarProdutos(
            @RequestParam(required = false) String search,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size,
            @RequestParam(defaultValue = "id") String sortBy,
            @RequestParam(defaultValue = "DESC") String sortDir) {
        
        Sort.Direction direction = sortDir.equalsIgnoreCase("ASC") ? Sort.Direction.ASC : Sort.Direction.DESC;
        Pageable pageable = PageRequest.of(page, size, Sort.by(direction, sortBy));
        
        Page<Produto> produtos;
        if (search != null && !search.trim().isEmpty()) {
            produtos = produtoService.buscarProdutos(search, pageable);
        } else {
            produtos = produtoService.listarProdutos(pageable);
        }
        
        return ResponseEntity.ok(produtos);
    }
    
    @GetMapping("/{id}")
    @PreAuthorize("hasRole('GERENTE')")
    public ResponseEntity<Produto> buscarProduto(@PathVariable Long id) {
        return ResponseEntity.ok(produtoService.buscarPorId(id));
    }
    
    @PostMapping
    @PreAuthorize("hasRole('GERENTE')")
    public ResponseEntity<Produto> cadastrarProduto(@RequestBody ProdutoRequest request) {
        return ResponseEntity.ok(produtoService.cadastrarProduto(request));
    }
    
    @PutMapping("/{id}")
    @PreAuthorize("hasRole('GERENTE')")
    public ResponseEntity<Produto> atualizarProduto(
            @PathVariable Long id,
            @RequestBody ProdutoRequest request) {
        return ResponseEntity.ok(produtoService.atualizarProduto(id, request));
    }
    
    @DeleteMapping("/{id}")
    @PreAuthorize("hasRole('GERENTE')")
    public ResponseEntity<Void> excluirProduto(@PathVariable Long id) {
        produtoService.excluirProduto(id);
        return ResponseEntity.noContent().build();
    }
    
    @PatchMapping("/{id}/reabastecer")
    @PreAuthorize("hasRole('GERENTE')")
    public ResponseEntity<Produto> reabastecerEstoque(
            @PathVariable Long id,
            @RequestBody ReabastecerEstoqueRequest request) {
        return ResponseEntity.ok(produtoService.reabastecerEstoque(id, request.getQuantidade()));
    }
}
