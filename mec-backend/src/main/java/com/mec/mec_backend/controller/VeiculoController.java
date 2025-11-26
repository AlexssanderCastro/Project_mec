package com.mec.mec_backend.controller;

import java.util.List;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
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
import com.mec.mec_backend.model.Role;
import com.mec.mec_backend.model.Usuario;
import com.mec.mec_backend.model.Veiculo;
import com.mec.mec_backend.repository.UsuarioRepository;
import com.mec.mec_backend.security.UserDetailsImpl;
import com.mec.mec_backend.service.VeiculoService;

import lombok.RequiredArgsConstructor;

@RestController
@RequestMapping("/api/veiculos")
@RequiredArgsConstructor
@CrossOrigin(origins = "*")
public class VeiculoController {
    
    private final VeiculoService veiculoService;
    private final UsuarioRepository usuarioRepository;
    
    @GetMapping("/meus")
    @PreAuthorize("hasRole('CLIENTE')")
    public ResponseEntity<List<VeiculoResponse>> listarMeusVeiculos(Authentication authentication) {
        UserDetailsImpl userDetails = (UserDetailsImpl) authentication.getPrincipal();
        Usuario usuario = usuarioRepository.findByUsername(userDetails.getUsername())
            .orElseThrow(() -> new RuntimeException("Usuário não encontrado"));
        
        if (usuario.getCliente() == null) {
            throw new RuntimeException("Cliente não encontrado");
        }
        
        List<Veiculo> veiculos = veiculoService.listarVeiculosPorCliente(usuario.getCliente().getId());
        List<VeiculoResponse> response = veiculos.stream()
            .map(VeiculoResponse::fromEntity)
            .toList();
        
        return ResponseEntity.ok(response);
    }
    
    @GetMapping
    @PreAuthorize("hasRole('GERENTE')")
    public ResponseEntity<?> listarTodosVeiculos(
            @RequestParam(required = false) String search,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size,
            @RequestParam(defaultValue = "id") String sortBy,
            @RequestParam(defaultValue = "DESC") String sortDir) {
        
        Sort.Direction direction = sortDir.equalsIgnoreCase("ASC") ? Sort.Direction.ASC : Sort.Direction.DESC;
        Pageable pageable = PageRequest.of(page, size, Sort.by(direction, sortBy));
        
        Page<Veiculo> veiculos;
        if (search != null && !search.trim().isEmpty()) {
            veiculos = veiculoService.buscarVeiculos(search, pageable);
        } else {
            veiculos = veiculoService.listarTodosVeiculos(pageable);
        }
        
        Page<VeiculoResponse> response = veiculos.map(VeiculoResponse::fromEntity);
        
        return ResponseEntity.ok(response);
    }
    
    @GetMapping("/{id}")
    @PreAuthorize("hasAnyRole('CLIENTE', 'GERENTE')")
    public ResponseEntity<VeiculoResponse> buscarVeiculo(@PathVariable Long id) {
        Veiculo veiculo = veiculoService.buscarPorId(id);
        return ResponseEntity.ok(VeiculoResponse.fromEntity(veiculo));
    }
    
    @PostMapping
    @PreAuthorize("hasAnyRole('CLIENTE', 'GERENTE')")
    public ResponseEntity<VeiculoResponse> cadastrarVeiculo(
            @RequestBody VeiculoRequest request,
            Authentication authentication) {
        
        UserDetailsImpl userDetails = (UserDetailsImpl) authentication.getPrincipal();
        Usuario usuario = usuarioRepository.findByUsername(userDetails.getUsername())
            .orElseThrow(() -> new RuntimeException("Usuário não encontrado"));
        
        if (usuario.getRole() == Role.CLIENTE) {
            if (usuario.getCliente() == null) {
                throw new RuntimeException("Cliente não encontrado");
            }
            request.setClienteId(usuario.getCliente().getId());
        } else if (usuario.getRole() == Role.GERENTE) {
            if (request.getClienteId() == null) {
                throw new RuntimeException("Cliente deve ser informado");
            }
        }
        
        Veiculo veiculo = veiculoService.cadastrarVeiculo(request);
        return ResponseEntity.ok(VeiculoResponse.fromEntity(veiculo));
    }
    
    @PutMapping("/{id}")
    @PreAuthorize("hasAnyRole('CLIENTE', 'GERENTE')")
    public ResponseEntity<VeiculoResponse> atualizarVeiculo(
            @PathVariable Long id,
            @RequestBody VeiculoRequest request,
            Authentication authentication) {
        
        UserDetailsImpl userDetails = (UserDetailsImpl) authentication.getPrincipal();
        Usuario usuario = usuarioRepository.findByUsername(userDetails.getUsername())
            .orElseThrow(() -> new RuntimeException("Usuário não encontrado"));
        
        if (usuario.getRole() == Role.CLIENTE) {
            if (usuario.getCliente() == null) {
                throw new RuntimeException("Cliente não encontrado");
            }
            request.setClienteId(usuario.getCliente().getId());
        } else if (usuario.getRole() == Role.GERENTE) {
            if (request.getClienteId() == null) {
                throw new RuntimeException("Cliente deve ser informado");
            }
        }
        
        Veiculo veiculo = veiculoService.atualizarVeiculo(id, request);
        return ResponseEntity.ok(VeiculoResponse.fromEntity(veiculo));
    }
    
    @DeleteMapping("/{id}")
    @PreAuthorize("hasAnyRole('CLIENTE', 'GERENTE')")
    public ResponseEntity<Void> excluirVeiculo(@PathVariable Long id) {
        veiculoService.excluirVeiculo(id);
        return ResponseEntity.ok().build();
    }
}
