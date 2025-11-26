package com.mec.mec_backend.controller;

import java.util.List;
import java.util.stream.Collectors;

import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.mec.mec_backend.dto.ClienteResponse;
import com.mec.mec_backend.repository.ClienteRepository;

import lombok.RequiredArgsConstructor;

@RestController
@RequestMapping("/api/clientes")
@RequiredArgsConstructor
@CrossOrigin(origins = "*")
public class ClienteController {
    
    private final ClienteRepository clienteRepository;
    
    @GetMapping
    @PreAuthorize("hasRole('GERENTE')")
    public ResponseEntity<List<ClienteResponse>> listarClientes() {
        List<ClienteResponse> clientes = clienteRepository.findAll().stream()
            .map(ClienteResponse::fromEntity)
            .collect(Collectors.toList());
        return ResponseEntity.ok(clientes);
    }
}
