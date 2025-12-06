package com.mec.mec_backend.repository;

import java.util.Optional;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import com.mec.mec_backend.model.Produto;

@Repository
public interface ProdutoRepository extends JpaRepository<Produto, Long> {
    
    Optional<Produto> findByCodigo(String codigo);
    
        @Query("SELECT p FROM Produto p WHERE p.ativo = true AND (" +
            "LOWER(p.nome) LIKE LOWER(CONCAT('%', :search, '%')) OR " +
            "LOWER(p.codigo) LIKE LOWER(CONCAT('%', :search, '%')) OR " +
            "LOWER(p.descricao) LIKE LOWER(CONCAT('%', :search, '%')))")
    Page<Produto> searchProdutos(@Param("search") String search, Pageable pageable);
    
    Page<Produto> findByAtivoTrue(Pageable pageable);
    
    Page<Produto> findByEstoqueAtualLessThan(Integer quantidade, Pageable pageable);
    
    @Query("SELECT p.codigo FROM Produto p WHERE UPPER(p.codigo) LIKE UPPER(CONCAT(:base, '%'))")
    java.util.List<String> findCodigosSimilares(@Param("base") String base);
}
