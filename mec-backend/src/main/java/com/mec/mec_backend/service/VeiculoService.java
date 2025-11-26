package com.mec.mec_backend.service;

import java.util.List;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.mec.mec_backend.dto.VeiculoRequest;
import com.mec.mec_backend.model.Cliente;
import com.mec.mec_backend.model.Veiculo;
import com.mec.mec_backend.repository.ClienteRepository;
import com.mec.mec_backend.repository.VeiculoRepository;

import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class VeiculoService {
    
    private final VeiculoRepository veiculoRepository;
    private final ClienteRepository clienteRepository;
    
    public List<Veiculo> listarVeiculosPorCliente(Long clienteId) {
        return veiculoRepository.findByClienteIdAndAtivoTrue(clienteId);
    }
    
    public Page<Veiculo> listarTodosVeiculos(Pageable pageable) {
        return veiculoRepository.findByAtivoTrue(pageable);
    }
    
    public Page<Veiculo> buscarVeiculos(String search, Pageable pageable) {
        return veiculoRepository.searchVeiculos(search, pageable);
    }
    
    public Veiculo buscarPorId(Long id) {
        return veiculoRepository.findById(id)
            .orElseThrow(() -> new RuntimeException("Veículo não encontrado"));
    }
    
    @Transactional
    public Veiculo cadastrarVeiculo(VeiculoRequest request) {
        if (veiculoRepository.existsByPlacaAndAtivoTrue(request.getPlaca())) {
            throw new RuntimeException("Já existe um veículo cadastrado com esta placa");
        }
        
        Cliente cliente = clienteRepository.findById(request.getClienteId())
            .orElseThrow(() -> new RuntimeException("Cliente não encontrado"));
        
        Veiculo veiculo = new Veiculo();
        veiculo.setCliente(cliente);
        veiculo.setPlaca(request.getPlaca().toUpperCase());
        veiculo.setMarca(request.getMarca());
        veiculo.setModelo(request.getModelo());
        veiculo.setAno(request.getAno());
        veiculo.setCor(request.getCor());
        veiculo.setAnoModelo(request.getAnoModelo());
        veiculo.setObservacoes(request.getObservacoes());
        veiculo.setAtivo(true);
        
        return veiculoRepository.save(veiculo);
    }
    
    @Transactional
    public Veiculo atualizarVeiculo(Long id, VeiculoRequest request) {
        Veiculo veiculo = buscarPorId(id);
        
        if (!veiculo.getPlaca().equalsIgnoreCase(request.getPlaca()) && 
            veiculoRepository.existsByPlacaAndAtivoTrueAndIdNot(request.getPlaca(), id)) {
            throw new RuntimeException("Já existe um veículo cadastrado com esta placa");
        }
        
        if (request.getClienteId() != null && !veiculo.getCliente().getId().equals(request.getClienteId())) {
            Cliente cliente = clienteRepository.findById(request.getClienteId())
                .orElseThrow(() -> new RuntimeException("Cliente não encontrado"));
            veiculo.setCliente(cliente);
        }
        
        veiculo.setPlaca(request.getPlaca().toUpperCase());
        veiculo.setMarca(request.getMarca());
        veiculo.setModelo(request.getModelo());
        veiculo.setAno(request.getAno());
        veiculo.setCor(request.getCor());
        veiculo.setAnoModelo(request.getAnoModelo());
        veiculo.setObservacoes(request.getObservacoes());
        
        return veiculoRepository.save(veiculo);
    }
    
    @Transactional
    public void excluirVeiculo(Long id) {
        Veiculo veiculo = buscarPorId(id);
        veiculo.setAtivo(false);
        veiculoRepository.save(veiculo);
    }
}
