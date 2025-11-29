package com.mec.mec_backend.repository;

import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import com.mec.mec_backend.model.Cliente;
import com.mec.mec_backend.model.Usuario;

@Repository
public interface ClienteRepository extends JpaRepository<Cliente, Long> {
    Optional<Cliente> findByUsuario(Usuario usuario);
    Optional<Cliente> findByUsuarioId(Long usuarioId);
    java.util.List<Cliente> findByNomeContainingIgnoreCaseOrEmailContainingIgnoreCase(String nome, String email);
}
