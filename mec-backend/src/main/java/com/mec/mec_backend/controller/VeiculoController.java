package com.mec.mec_backend.controller;

import java.util.List;

import org.springframework.data.domain.Page;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import com.mec.mec_backend.dto.VeiculoRequest;
import com.mec.mec_backend.dto.VeiculoResponse;
import com.mec.mec_backend.service.VeiculoService;

import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;

@RestController
@RequestMapping("/api/veiculos")
@RequiredArgsConstructor
@CrossOrigin(origins = "*")
public class VeiculoController {
    
    private final VeiculoService veiculoService;
    
    @GetMapping("/meus")
    @PreAuthorize("hasRole('CLIENTE')")
    public ResponseEntity<List<VeiculoResponse>> listarMeusVeiculos(Authentication authentication) {
        return ResponseEntity.ok(veiculoService.listarMeusVeiculosParaUsuarioAtual());
    }
    
    @GetMapping
    @PreAuthorize("hasRole('GERENTE')")
    public ResponseEntity<Page<VeiculoResponse>> listarTodosVeiculos(
            @RequestParam(required = false) String search,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size,
            @RequestParam(defaultValue = "id") String sortBy,
            @RequestParam(defaultValue = "DESC") String sortDir) {
        
        return ResponseEntity.ok(veiculoService.listarTodosVeiculosComPaginacao(search, page, size, sortBy, sortDir));
    }
    
    @GetMapping("/{id}")
    @PreAuthorize("hasAnyRole('CLIENTE', 'GERENTE')")
    public ResponseEntity<VeiculoResponse> buscarVeiculo(@PathVariable Long id) {
        return ResponseEntity.ok(veiculoService.buscarVeiculoPorId(id));
    }
    
    @PostMapping
    @PreAuthorize("hasAnyRole('CLIENTE', 'GERENTE')")
    public ResponseEntity<VeiculoResponse> cadastrarVeiculo(
            @Valid @RequestBody VeiculoRequest request,
            Authentication authentication) {
        return ResponseEntity.ok(veiculoService.cadastrarVeiculoParaUsuarioAtual(request));
    }
    
    @PutMapping("/{id}")
    @PreAuthorize("hasAnyRole('CLIENTE', 'GERENTE')")
    public ResponseEntity<VeiculoResponse> atualizarVeiculo(
            @PathVariable Long id,
            @Valid @RequestBody VeiculoRequest request,
            Authentication authentication) {
        return ResponseEntity.ok(veiculoService.atualizarVeiculoParaUsuarioAtual(id, request));
    }
    
    @DeleteMapping("/{id}")
    @PreAuthorize("hasAnyRole('CLIENTE', 'GERENTE')")
    public ResponseEntity<Void> excluirVeiculo(@PathVariable Long id) {
        veiculoService.excluirVeiculo(id);
        return ResponseEntity.ok().build();
    }
}
