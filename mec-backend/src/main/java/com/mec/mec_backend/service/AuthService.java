package com.mec.mec_backend.service;

import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import com.mec.mec_backend.dto.AuthResponse;
import com.mec.mec_backend.dto.LoginRequest;
import com.mec.mec_backend.dto.RegisterRequest;
import com.mec.mec_backend.model.Cliente;
import com.mec.mec_backend.model.Role;
import com.mec.mec_backend.model.Usuario;
import com.mec.mec_backend.repository.ClienteRepository;
import com.mec.mec_backend.repository.UsuarioRepository;
import com.mec.mec_backend.security.JwtTokenProvider;
import com.mec.mec_backend.security.UserDetailsImpl;

import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class AuthService {
    
    private final AuthenticationManager authenticationManager;
    private final UsuarioRepository usuarioRepository;
    private final ClienteRepository clienteRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtTokenProvider tokenProvider;

    public AuthResponse login(LoginRequest request) {
        Authentication authentication = authenticationManager.authenticate(
            new UsernamePasswordAuthenticationToken(request.getUsername(), request.getPassword())
        );

        String token = tokenProvider.generateToken(authentication);
        UserDetailsImpl userDetails = (UserDetailsImpl) authentication.getPrincipal();
        
        Usuario usuario = usuarioRepository.findByUsername(userDetails.getUsername())
            .orElseThrow(() -> new RuntimeException("Usuário não encontrado"));

        return new AuthResponse(token, usuario.getId(), usuario.getUsername(), 
                               usuario.getNome(), usuario.getEmail(), usuario.getTelefone(), usuario.getRole());
    }

    public AuthResponse registerCliente(RegisterRequest request) {
        if (usuarioRepository.existsByUsername(request.getUsername())) {
            throw new RuntimeException("Username já está em uso!");
        }

        if (usuarioRepository.existsByEmail(request.getEmail())) {
            throw new RuntimeException("Email já está em uso!");
        }

        Usuario usuario = new Usuario();
        usuario.setUsername(request.getUsername());
        usuario.setPassword(passwordEncoder.encode(request.getPassword()));
        usuario.setNome(request.getNome());
        usuario.setEmail(request.getEmail());
        usuario.setTelefone(request.getTelefone());
        usuario.setRole(Role.CLIENTE);

        Usuario savedUsuario = usuarioRepository.save(usuario);

        Cliente cliente = new Cliente();
        cliente.setUsuario(savedUsuario);
        clienteRepository.save(cliente);

        Authentication authentication = authenticationManager.authenticate(
            new UsernamePasswordAuthenticationToken(request.getUsername(), request.getPassword())
        );

        String token = tokenProvider.generateToken(authentication);

        return new AuthResponse(token, savedUsuario.getId(), savedUsuario.getUsername(), 
                               savedUsuario.getNome(), savedUsuario.getEmail(), savedUsuario.getTelefone(), savedUsuario.getRole());
    }
}
