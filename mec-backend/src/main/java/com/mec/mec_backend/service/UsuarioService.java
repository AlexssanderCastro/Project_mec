package com.mec.mec_backend.service;

import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import com.mec.mec_backend.dto.AlterarSenhaRequest;
import com.mec.mec_backend.dto.AuthResponse;
import com.mec.mec_backend.dto.UpdatePerfilRequest;
import com.mec.mec_backend.model.Usuario;
import com.mec.mec_backend.repository.UsuarioRepository;

import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class UsuarioService {
    
    private final UsuarioRepository usuarioRepository;
    private final PasswordEncoder passwordEncoder;

    public AuthResponse atualizarPerfil(Long usuarioId, UpdatePerfilRequest request) {
        Usuario usuario = usuarioRepository.findById(usuarioId)
            .orElseThrow(() -> new RuntimeException("Usuário não encontrado"));

        if (request.getNome() != null && !request.getNome().isEmpty()) {
            usuario.setNome(request.getNome());
        }
        
        if (request.getEmail() != null && !request.getEmail().isEmpty()) {
            if (usuarioRepository.existsByEmail(request.getEmail()) && 
                !usuario.getEmail().equals(request.getEmail())) {
                throw new RuntimeException("Email já está em uso!");
            }
            usuario.setEmail(request.getEmail());
        }
        
        if (request.getTelefone() != null) {
            usuario.setTelefone(request.getTelefone());
        }

        Usuario savedUsuario = usuarioRepository.save(usuario);

        return new AuthResponse(null, savedUsuario.getId(), savedUsuario.getUsername(), 
                               savedUsuario.getNome(), savedUsuario.getEmail(), 
                               savedUsuario.getTelefone(), savedUsuario.getRole());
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
