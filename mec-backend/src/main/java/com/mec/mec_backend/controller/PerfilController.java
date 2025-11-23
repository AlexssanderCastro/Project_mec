package com.mec.mec_backend.controller;

import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.mec.mec_backend.dto.AlterarSenhaRequest;
import com.mec.mec_backend.dto.AuthResponse;
import com.mec.mec_backend.dto.UpdatePerfilRequest;
import com.mec.mec_backend.security.UserDetailsImpl;
import com.mec.mec_backend.service.UsuarioService;

import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;

@RestController
@RequestMapping("/api/perfil")
@RequiredArgsConstructor
@PreAuthorize("isAuthenticated()")
public class PerfilController {
    
    private final UsuarioService usuarioService;

    @PutMapping("/atualizar")
    public ResponseEntity<AuthResponse> atualizarPerfil(
            @AuthenticationPrincipal UserDetailsImpl userDetails,
            @Valid @RequestBody UpdatePerfilRequest request) {
        AuthResponse response = usuarioService.atualizarPerfil(userDetails.getId(), request);
        return ResponseEntity.ok(response);
    }

    @PutMapping("/alterar-senha")
    public ResponseEntity<?> alterarSenha(
            @AuthenticationPrincipal UserDetailsImpl userDetails,
            @Valid @RequestBody AlterarSenhaRequest request) {
        usuarioService.alterarSenha(userDetails.getId(), request);
        return ResponseEntity.ok().body("Senha alterada com sucesso!");
    }
}
