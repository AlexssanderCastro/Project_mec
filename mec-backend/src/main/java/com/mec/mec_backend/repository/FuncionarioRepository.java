package com.mec.mec_backend.repository;

import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import com.mec.mec_backend.model.Funcionario;
import com.mec.mec_backend.model.Usuario;

@Repository
public interface FuncionarioRepository extends JpaRepository<Funcionario, Long> {
    Optional<Funcionario> findByUsuario(Usuario usuario);
    Optional<Funcionario> findByUsuarioId(Long usuarioId);
    List<Funcionario> findByUsuarioRole(com.mec.mec_backend.model.Role role);
}
