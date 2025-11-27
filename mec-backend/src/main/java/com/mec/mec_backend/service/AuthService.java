package com.mec.mec_backend.service;

import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import com.mec.mec_backend.dto.AuthResponse;
import com.mec.mec_backend.dto.ClienteRequest;
import com.mec.mec_backend.dto.LoginRequest;
import com.mec.mec_backend.model.Cliente;
import com.mec.mec_backend.model.Funcionario;
import com.mec.mec_backend.model.Role;
import com.mec.mec_backend.model.Usuario;
import com.mec.mec_backend.repository.ClienteRepository;
import com.mec.mec_backend.repository.FuncionarioRepository;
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
    private final FuncionarioRepository funcionarioRepository;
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

        // Buscar dados pessoais de Cliente ou Funcionario
        String nome;
        String email;
        String telefone;

        if (usuario.getRole() == Role.CLIENTE) {
            Cliente cliente = clienteRepository.findByUsuario(usuario)
                .orElseThrow(() -> new RuntimeException("Cliente não encontrado"));
            nome = cliente.getNome();
            email = cliente.getEmail();
            telefone = cliente.getTelefone();
        } else {
            Funcionario funcionario = funcionarioRepository.findByUsuario(usuario)
                .orElseThrow(() -> new RuntimeException("Funcionário não encontrado"));
            nome = funcionario.getNome();
            email = funcionario.getEmail();
            telefone = funcionario.getTelefone();
        }

        return new AuthResponse(token, usuario.getId(), usuario.getUsername(), 
                               nome, email, telefone, usuario.getRole());
    }

    public AuthResponse registerCliente(ClienteRequest request) {
        if (usuarioRepository.existsByUsername(request.getUsername())) {
            throw new RuntimeException("Username já está em uso!");
        }

        // Criar usuario
        Usuario usuario = new Usuario();
        usuario.setUsername(request.getUsername());
        usuario.setPassword(passwordEncoder.encode(request.getPassword()));
        usuario.setRole(Role.CLIENTE);
        usuario.setAtivo(true);
        Usuario savedUsuario = usuarioRepository.save(usuario);

        // Criar cliente
        Cliente cliente = new Cliente();
        cliente.setUsuario(savedUsuario);
        cliente.setNome(request.getNome());
        cliente.setEmail(request.getEmail());
        cliente.setTelefone(request.getTelefone());
        cliente.setCpf(request.getCpf());
        cliente.setEndereco(request.getEndereco());
        cliente.setDataNascimento(request.getDataNascimento());
        clienteRepository.save(cliente);

        Authentication authentication = authenticationManager.authenticate(
            new UsernamePasswordAuthenticationToken(request.getUsername(), request.getPassword())
        );

        String token = tokenProvider.generateToken(authentication);

        return new AuthResponse(token, savedUsuario.getId(), savedUsuario.getUsername(), 
                               cliente.getNome(), cliente.getEmail(), cliente.getTelefone(), savedUsuario.getRole());
    }
}
