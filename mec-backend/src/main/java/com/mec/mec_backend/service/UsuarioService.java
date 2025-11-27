package com.mec.mec_backend.service;

import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import com.mec.mec_backend.dto.AlterarSenhaRequest;
import com.mec.mec_backend.dto.AuthResponse;
import com.mec.mec_backend.dto.UpdatePerfilRequest;
import com.mec.mec_backend.model.Cliente;
import com.mec.mec_backend.model.Funcionario;
import com.mec.mec_backend.model.Role;
import com.mec.mec_backend.model.Usuario;
import com.mec.mec_backend.repository.ClienteRepository;
import com.mec.mec_backend.repository.FuncionarioRepository;
import com.mec.mec_backend.repository.UsuarioRepository;

import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class UsuarioService {
    
    private final UsuarioRepository usuarioRepository;
    private final ClienteRepository clienteRepository;
    private final FuncionarioRepository funcionarioRepository;
    private final PasswordEncoder passwordEncoder;

    public AuthResponse atualizarPerfil(Long usuarioId, UpdatePerfilRequest request) {
        Usuario usuario = usuarioRepository.findById(usuarioId)
            .orElseThrow(() -> new RuntimeException("Usuário não encontrado"));

        // Buscar e atualizar dados pessoais de Cliente ou Funcionario
        if (usuario.getRole() == Role.CLIENTE) {
            Cliente cliente = clienteRepository.findByUsuario(usuario)
                .orElseThrow(() -> new RuntimeException("Cliente não encontrado"));
            
            if (request.getNome() != null && !request.getNome().isEmpty()) {
                cliente.setNome(request.getNome());
            }
            
            if (request.getEmail() != null && !request.getEmail().isEmpty()) {
                cliente.setEmail(request.getEmail());
            }
            
            if (request.getTelefone() != null) {
                cliente.setTelefone(request.getTelefone());
            }
            
            clienteRepository.save(cliente);
            
            return new AuthResponse(null, usuario.getId(), usuario.getUsername(), 
                                   cliente.getNome(), cliente.getEmail(), 
                                   cliente.getTelefone(), usuario.getRole());
        } else {
            Funcionario funcionario = funcionarioRepository.findByUsuario(usuario)
                .orElseThrow(() -> new RuntimeException("Funcionário não encontrado"));
            
            if (request.getNome() != null && !request.getNome().isEmpty()) {
                funcionario.setNome(request.getNome());
            }
            
            if (request.getEmail() != null && !request.getEmail().isEmpty()) {
                funcionario.setEmail(request.getEmail());
            }
            
            if (request.getTelefone() != null) {
                funcionario.setTelefone(request.getTelefone());
            }
            
            funcionarioRepository.save(funcionario);
            
            return new AuthResponse(null, usuario.getId(), usuario.getUsername(), 
                                   funcionario.getNome(), funcionario.getEmail(), 
                                   funcionario.getTelefone(), usuario.getRole());
        }
    }

    public void alterarSenha(Long usuarioId, AlterarSenhaRequest request) {
        Usuario usuario = usuarioRepository.findById(usuarioId)
            .orElseThrow(() -> new RuntimeException("Usuário não encontrado"));

        if (!passwordEncoder.matches(request.getSenhaAtual(), usuario.getPassword())) {
            throw new RuntimeException("Senha atual incorreta!");
        }

        usuario.setPassword(passwordEncoder.encode(request.getNovaSenha()));
        usuarioRepository.save(usuario);
    }
    
    public Usuario buscarPorUsername(String username) {
        return usuarioRepository.findByUsername(username)
            .orElseThrow(() -> new RuntimeException("Usuário não encontrado"));
    }
}
