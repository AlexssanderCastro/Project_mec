package com.mec.mec_backend.service;

import java.util.List;
import java.util.stream.Collectors;

import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import com.mec.mec_backend.dto.FuncionarioRequest;
import com.mec.mec_backend.dto.FuncionarioResponse;
import com.mec.mec_backend.dto.UpdateFuncionarioRequest;
import com.mec.mec_backend.model.Funcionario;
import com.mec.mec_backend.model.Role;
import com.mec.mec_backend.model.Usuario;
import com.mec.mec_backend.repository.FuncionarioRepository;
import com.mec.mec_backend.repository.UsuarioRepository;

import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class FuncionarioService {
    
    private final UsuarioRepository usuarioRepository;
    private final FuncionarioRepository funcionarioRepository;
    private final PasswordEncoder passwordEncoder;

    public FuncionarioResponse cadastrarFuncionario(FuncionarioRequest request) {
        if (usuarioRepository.existsByUsername(request.getUsername())) {
            throw new RuntimeException("Username já está em uso!");
        }

        if (request.getRole() == Role.CLIENTE) {
            throw new RuntimeException("Use o endpoint de registro público para clientes!");
        }

        // Criar usuario
        Usuario usuario = new Usuario();
        usuario.setUsername(request.getUsername());
        usuario.setPassword(passwordEncoder.encode(request.getPassword()));
        usuario.setRole(request.getRole());
        usuario.setAtivo(true);
        Usuario savedUsuario = usuarioRepository.save(usuario);

        // Criar funcionario
        Funcionario funcionario = new Funcionario();
        funcionario.setUsuario(savedUsuario);
        funcionario.setNome(request.getNome());
        funcionario.setEmail(request.getEmail());
        funcionario.setTelefone(request.getTelefone());
        funcionario.setSalario(request.getSalario());
        Funcionario savedFuncionario = funcionarioRepository.save(funcionario);

        return FuncionarioResponse.fromFuncionario(savedFuncionario);
    }

    public List<FuncionarioResponse> listarFuncionarios() {
        return funcionarioRepository.findAll().stream()
            .map(FuncionarioResponse::fromFuncionario)
            .collect(Collectors.toList());
    }

    public FuncionarioResponse atualizarFuncionario(Long id, UpdateFuncionarioRequest request) {
        Funcionario funcionario = funcionarioRepository.findById(id)
            .orElseThrow(() -> new RuntimeException("Funcionário não encontrado"));

        Usuario usuario = funcionario.getUsuario();

        // Atualizar username
        if (request.getUsername() != null && !request.getUsername().equals(usuario.getUsername())) {
            if (usuarioRepository.existsByUsername(request.getUsername())) {
                throw new RuntimeException("Username já está em uso!");
            }
            usuario.setUsername(request.getUsername());
        }

        // Atualizar role
        if (request.getRole() != null) {
            if (request.getRole() == Role.CLIENTE) {
                throw new RuntimeException("Não é permitido alterar para role CLIENTE através deste endpoint");
            }
            usuario.setRole(request.getRole());
        }

        // Atualizar senha
        if (request.getPassword() != null && !request.getPassword().isBlank()) {
            usuario.setPassword(passwordEncoder.encode(request.getPassword()));
        }

        usuarioRepository.save(usuario);

        // Atualizar dados do funcionario
        funcionario.setNome(request.getNome());
        funcionario.setEmail(request.getEmail());
        funcionario.setTelefone(request.getTelefone());
        funcionario.setSalario(request.getSalario());
        
        Funcionario savedFuncionario = funcionarioRepository.save(funcionario);
        return FuncionarioResponse.fromFuncionario(savedFuncionario);
    }

    public void desativarFuncionario(Long id) {
        Funcionario funcionario = funcionarioRepository.findById(id)
            .orElseThrow(() -> new RuntimeException("Funcionário não encontrado"));
        Usuario usuario = funcionario.getUsuario();
        usuario.setAtivo(false);
        usuarioRepository.save(usuario);
    }
}

