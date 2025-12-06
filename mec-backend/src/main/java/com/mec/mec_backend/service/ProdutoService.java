package com.mec.mec_backend.service;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import com.mec.mec_backend.dto.ProdutoRequest;
import com.mec.mec_backend.model.Produto;
import com.mec.mec_backend.repository.ProdutoRepository;

import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class ProdutoService {
    
    private final ProdutoRepository produtoRepository;
    private final com.mec.mec_backend.repository.ItemOrcamentoRepository itemOrcamentoRepository;
    
    public Page<Produto> listarProdutosComPaginacao(String search, int page, int size, String sortBy, String sortDir) {
        Sort.Direction direction = sortDir.equalsIgnoreCase("ASC") ? Sort.Direction.ASC : Sort.Direction.DESC;
        Pageable pageable = PageRequest.of(page, size, Sort.by(direction, sortBy));
        if (search != null && !search.trim().isEmpty()) {
            return produtoRepository.searchProdutos(search.trim(), pageable);
        } else {
            return produtoRepository.findByAtivoTrue(pageable);
        }
    }
    
    public Page<Produto> listarProdutos(Pageable pageable) {
        return produtoRepository.findByAtivoTrue(pageable);
    }
    
    public Page<Produto> buscarProdutos(String search, Pageable pageable) {
        if (search == null || search.trim().isEmpty()) {
            return produtoRepository.findByAtivoTrue(pageable);
        }
        return produtoRepository.searchProdutos(search.trim(), pageable);
    }
    
    public Produto buscarPorId(Long id) {
        return produtoRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Produto não encontrado"));
    }
    
    @Transactional
    @SuppressWarnings("UnnecessaryBoxing")
    public Produto cadastrarProduto(ProdutoRequest request) {
        String codigoNormalizado = request.getCodigo().trim().toUpperCase();
        
        if (produtoRepository.findByCodigo(codigoNormalizado).isPresent()) {
            String sugestao = sugerirCodigoDisponivel(codigoNormalizado);
            throw new com.mec.mec_backend.exception.BusinessException(
                HttpStatus.CONFLICT, 
                "Código já cadastrado. Sugestão: " + sugestao
            );
        }
        
        Produto produto = new Produto();
        produto.setCodigo(codigoNormalizado);
        produto.setNome(request.getNome());
        produto.setDescricao(request.getDescricao());
        produto.setPrecoAtual(request.getPrecoAtual());
        Integer estoqueInicial = request.getEstoqueAtual();
        produto.setEstoqueAtual(estoqueInicial != null ? estoqueInicial : Integer.valueOf(0));
        
        return produtoRepository.save(produto);
    }
    
    private String sugerirCodigoDisponivel(String codigoOriginal) {
        String base = codigoOriginal.replaceAll("\\d+$", "");
        if (base.isEmpty()) {
            base = codigoOriginal;
        }
        
        java.util.List<String> codigosSimilares = produtoRepository.findCodigosSimilares(base);
        
        if (codigosSimilares.isEmpty()) {
            return base + "-001";
        }
        
        int maiorNumero = 0;
        for (String codigo : codigosSimilares) {
            String numeroStr = codigo.replaceAll("[^0-9]", "");
            if (!numeroStr.isEmpty()) {
                try {
                    int numero = Integer.parseInt(numeroStr);
                    if (numero > maiorNumero) {
                        maiorNumero = numero;
                    }
                } catch (NumberFormatException e) {
                }
            }
        }
        
        int proximoNumero = maiorNumero + 1;
        return String.format("%s-%03d", base, proximoNumero);
    }
    
    @Transactional
    public Produto atualizarProduto(Long id, ProdutoRequest request) {
        Produto produto = buscarPorId(id);
        
        String codigoNormalizado = request.getCodigo().trim().toUpperCase();
        
        if (!codigoNormalizado.equals(produto.getCodigo())) {
            if (produtoRepository.findByCodigo(codigoNormalizado).isPresent()) {
                String sugestao = sugerirCodigoDisponivel(codigoNormalizado);
                throw new com.mec.mec_backend.exception.BusinessException(
                    HttpStatus.CONFLICT, 
                    "Código já cadastrado. Sugestão: " + sugestao
                );
            }
        }
        
        produto.setCodigo(codigoNormalizado);
        produto.setNome(request.getNome());
        produto.setDescricao(request.getDescricao());
        produto.setPrecoAtual(request.getPrecoAtual());
        produto.setEstoqueAtual(request.getEstoqueAtual() != null ? request.getEstoqueAtual() : produto.getEstoqueAtual());
        
        return produtoRepository.save(produto);
    }
    
    @Transactional
    public void excluirProduto(Long id) {
        Produto produto = buscarPorId(id);
        if (itemOrcamentoRepository.existsByProduto_Id(id)) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Não é possível excluir o produto: ele está associado a um orçamento/ordens de serviço");
        }
        
        produtoRepository.delete(produto);
    }
    
    @Transactional
    public Produto reabastecerEstoque(Long id, Integer quantidade) {
        if (quantidade <= 0) {
            throw new RuntimeException("Quantidade deve ser maior que zero");
        }
        
        Produto produto = buscarPorId(id);
        produto.setEstoqueAtual(produto.getEstoqueAtual() + quantidade);
        return produtoRepository.save(produto);
    }
}
