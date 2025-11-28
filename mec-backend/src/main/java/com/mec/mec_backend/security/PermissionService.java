package com.mec.mec_backend.security;

import java.util.Optional;

import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Component;

import com.mec.mec_backend.model.OrdemServico;
import com.mec.mec_backend.model.Usuario;
import com.mec.mec_backend.repository.OrdemServicoRepository;

import lombok.RequiredArgsConstructor;

@Component("permissionService")
@RequiredArgsConstructor
public class PermissionService {

    private final OrdemServicoRepository ordemServicoRepository;

    public boolean isOrdemOwner(Long ordemId) {
        if (ordemId == null) return false;
        Optional<OrdemServico> o = ordemServicoRepository.findById(ordemId);
        if (o.isEmpty()) return false;

        OrdemServico ordem = o.get();
        if (ordem.getCliente() == null || ordem.getCliente().getUsuario() == null) return false;
        Usuario usuario = ordem.getCliente().getUsuario();

        try {
            Authentication auth = SecurityContextHolder.getContext().getAuthentication();
            if (auth == null) return false;
            Object principal = auth.getPrincipal();
            if (principal instanceof com.mec.mec_backend.security.UserDetailsImpl ud) {
                Long userId = ud.getId();
                return usuario.getId().equals(userId);
            }
            return false;
        } catch (Exception e) {
            return false;
        }
    }
}

