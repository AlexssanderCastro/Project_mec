package com.mec.mec_backend.service;

import java.util.List;
import java.util.stream.Collectors;

import org.springframework.stereotype.Service;

import com.mec.mec_backend.dto.ClienteResponse;
import com.mec.mec_backend.repository.ClienteRepository;

import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class ClienteService {
    
    private final ClienteRepository clienteRepository;
    
    public List<ClienteResponse> listarClientes() {
        return clienteRepository.findAll().stream()
            .map(ClienteResponse::fromEntity)
            .collect(Collectors.toList());
    }
}
