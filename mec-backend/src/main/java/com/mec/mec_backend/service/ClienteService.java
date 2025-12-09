package com.mec.mec_backend.service;

import java.util.List;
import java.util.stream.Collectors;

import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import com.mec.mec_backend.dto.ClienteRequest;
import com.mec.mec_backend.dto.ClienteResponse;
import com.mec.mec_backend.dto.UpdateClienteRequest;
import com.mec.mec_backend.model.Cliente;
import com.mec.mec_backend.model.Role;
import com.mec.mec_backend.model.Usuario;
import com.mec.mec_backend.repository.ClienteRepository;
import com.mec.mec_backend.repository.UsuarioRepository;

import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class ClienteService {
    
    private final ClienteRepository clienteRepository;
    private final UsuarioRepository usuarioRepository;
    private final PasswordEncoder passwordEncoder;
    
    public ClienteResponse cadastrarCliente(ClienteRequest request) {
        if (usuarioRepository.existsByUsername(request.getUsername())) {
            throw new RuntimeException("Username já está em uso!");
        }

        
        Usuario usuario = new Usuario();
        usuario.setUsername(request.getUsername());
        usuario.setPassword(passwordEncoder.encode(request.getPassword()));
        usuario.setRole(Role.CLIENTE);
        usuario.setAtivo(true);
        Usuario savedUsuario = usuarioRepository.save(usuario);

        
        Cliente cliente = new Cliente();
        cliente.setUsuario(savedUsuario);
        cliente.setNome(request.getNome());
        cliente.setEmail(request.getEmail());
        cliente.setTelefone(request.getTelefone());
        cliente.setCpf(request.getCpf());
        cliente.setEndereco(request.getEndereco());
        cliente.setDataNascimento(request.getDataNascimento());
        Cliente savedCliente = clienteRepository.save(cliente);

        return ClienteResponse.fromCliente(savedCliente);
    }
    
    public List<ClienteResponse> listarClientes() {
        return clienteRepository.findAll().stream()
            .map(ClienteResponse::fromCliente)
            .collect(Collectors.toList());
    }

    public List<ClienteResponse> listarClientes(String q) {
        if (q == null || q.isBlank()) return listarClientes();
        String term = q.trim();
        return clienteRepository.findByNomeContainingIgnoreCaseOrEmailContainingIgnoreCase(term, term)
            .stream()
            .map(ClienteResponse::fromCliente)
            .collect(Collectors.toList());
    }

    public ClienteResponse buscarPorId(Long id) {
        Cliente cliente = clienteRepository.findById(id)
            .orElseThrow(() -> new RuntimeException("Cliente não encontrado"));
        return ClienteResponse.fromCliente(cliente);
    }

    public ClienteResponse atualizarCliente(Long id, UpdateClienteRequest request) {
        Cliente cliente = clienteRepository.findById(id)
            .orElseThrow(() -> new RuntimeException("Cliente não encontrado"));

        Usuario usuario = cliente.getUsuario();

        
        if (request.getUsername() != null && !request.getUsername().equals(usuario.getUsername())) {
            if (usuarioRepository.existsByUsername(request.getUsername())) {
                throw new RuntimeException("Username já está em uso!");
            }
            usuario.setUsername(request.getUsername());
        }

        
        if (request.getPassword() != null && !request.getPassword().isBlank()) {
            usuario.setPassword(passwordEncoder.encode(request.getPassword()));
        }

        usuarioRepository.save(usuario);

        
        cliente.setNome(request.getNome());
        cliente.setEmail(request.getEmail());
        cliente.setTelefone(request.getTelefone());
        cliente.setCpf(request.getCpf());
        cliente.setEndereco(request.getEndereco());
        cliente.setDataNascimento(request.getDataNascimento());
        
        Cliente savedCliente = clienteRepository.save(cliente);
        return ClienteResponse.fromCliente(savedCliente);
    }

    public void desativarCliente(Long id) {
        Cliente cliente = clienteRepository.findById(id)
            .orElseThrow(() -> new RuntimeException("Cliente não encontrado"));
        Usuario usuario = cliente.getUsuario();
        usuario.setAtivo(false);
        usuarioRepository.save(usuario);
    }
}

