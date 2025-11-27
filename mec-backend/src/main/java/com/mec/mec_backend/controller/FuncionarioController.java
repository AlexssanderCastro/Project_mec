package com.mec.mec_backend.controller;

import java.util.List;

import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.mec.mec_backend.dto.FuncionarioRequest;
import com.mec.mec_backend.dto.FuncionarioResponse;
import com.mec.mec_backend.dto.UpdateFuncionarioRequest;
import com.mec.mec_backend.service.FuncionarioService;

import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;

@RestController
@RequestMapping("/api/funcionarios")
@RequiredArgsConstructor
@PreAuthorize("hasRole('GERENTE')")
public class FuncionarioController {
    
    private final FuncionarioService funcionarioService;

    @PostMapping
    public ResponseEntity<FuncionarioResponse> cadastrar(@Valid @RequestBody FuncionarioRequest request) {
        return ResponseEntity.ok(funcionarioService.cadastrarFuncionario(request));
    }

    @GetMapping
    public ResponseEntity<List<FuncionarioResponse>> listar() {
        return ResponseEntity.ok(funcionarioService.listarFuncionarios());
    }

    @PutMapping("/{id}")
    public ResponseEntity<FuncionarioResponse> atualizar(@PathVariable Long id, @Valid @RequestBody UpdateFuncionarioRequest request) {
        return ResponseEntity.ok(funcionarioService.atualizarFuncionario(id, request));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> desativar(@PathVariable Long id) {
        funcionarioService.desativarFuncionario(id);
        return ResponseEntity.noContent().build();
    }
}
