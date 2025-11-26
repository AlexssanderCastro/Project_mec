package com.mec.mec_backend.repository;

import java.util.List;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import com.mec.mec_backend.model.Veiculo;

@Repository
public interface VeiculoRepository extends JpaRepository<Veiculo, Long> {
    
    List<Veiculo> findByClienteIdAndAtivoTrue(Long clienteId);
    
    Page<Veiculo> findByAtivoTrue(Pageable pageable);
    
    @Query("SELECT v FROM Veiculo v WHERE v.ativo = true AND " +
           "(LOWER(v.placa) LIKE LOWER(CONCAT('%', :search, '%')) OR " +
           "LOWER(v.marca) LIKE LOWER(CONCAT('%', :search, '%')) OR " +
           "LOWER(v.modelo) LIKE LOWER(CONCAT('%', :search, '%')) OR " +
           "LOWER(v.cliente.usuario.nome) LIKE LOWER(CONCAT('%', :search, '%')))")
    Page<Veiculo> searchVeiculos(@Param("search") String search, Pageable pageable);
    
    boolean existsByPlacaAndAtivoTrue(String placa);
    
    boolean existsByPlacaAndAtivoTrueAndIdNot(String placa, Long id);
}
