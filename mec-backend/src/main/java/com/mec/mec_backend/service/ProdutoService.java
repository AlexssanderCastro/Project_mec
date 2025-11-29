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
        if (request.getCodigo() != null && !request.getCodigo().trim().isEmpty()) {
            produtoRepository.findByCodigo(request.getCodigo())
                    .ifPresent(p -> {
                        throw new RuntimeException("Código de produto já existe");
                    });
        }
        
        Produto produto = new Produto();
        produto.setCodigo(request.getCodigo());
        produto.setNome(request.getNome());
        produto.setDescricao(request.getDescricao());
        produto.setPrecoAtual(request.getPrecoAtual());
        Integer estoqueInicial = request.getEstoqueAtual();
        produto.setEstoqueAtual(estoqueInicial != null ? estoqueInicial : Integer.valueOf(0));
        
        return produtoRepository.save(produto);
    }
    
    @Transactional
    public Produto atualizarProduto(Long id, ProdutoRequest request) {
        Produto produto = buscarPorId(id);
        
        if (request.getCodigo() != null && !request.getCodigo().equals(produto.getCodigo())) {
            produtoRepository.findByCodigo(request.getCodigo())
                    .ifPresent(p -> {
                        if (!p.getId().equals(id)) {
                            throw new RuntimeException("Código de produto já existe");
                        }
                    });
        }
        
        produto.setCodigo(request.getCodigo());
        produto.setNome(request.getNome());
        produto.setDescricao(request.getDescricao());
        produto.setPrecoAtual(request.getPrecoAtual());
        produto.setEstoqueAtual(request.getEstoqueAtual() != null ? request.getEstoqueAtual() : produto.getEstoqueAtual());
        
        return produtoRepository.save(produto);
    }
    
    @Transactional
    public void excluirProduto(Long id) {
        Produto produto = buscarPorId(id);
        // check if product is used in any orçamento items
        if (itemOrcamentoRepository.existsByProduto_Id(id)) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Não é possível excluir o produto: ele está associado a um orçamento/ordens de serviço");
        }
        // perform hard delete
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
