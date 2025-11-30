package com.mec.mec_backend.service;

import java.util.List;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import com.mec.mec_backend.dto.VeiculoRequest;
import com.mec.mec_backend.dto.VeiculoResponse;
import com.mec.mec_backend.model.Cliente;
import com.mec.mec_backend.model.Role;
import com.mec.mec_backend.model.Usuario;
import com.mec.mec_backend.model.Veiculo;
import com.mec.mec_backend.repository.ClienteRepository;
import com.mec.mec_backend.repository.OrdemServicoRepository;
import com.mec.mec_backend.repository.VeiculoRepository;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;

@Service
@RequiredArgsConstructor
@Slf4j
public class VeiculoService {
    
    private final VeiculoRepository veiculoRepository;
    private final ClienteRepository clienteRepository;
    private final OrdemServicoRepository ordemServicoRepository;
    private final com.mec.mec_backend.service.UsuarioService usuarioService;
    
    public List<VeiculoResponse> listarMeusVeiculos(Usuario usuario) {
        if (usuario.getCliente() == null) {
            throw new RuntimeException("Cliente não encontrado");
        }
        
        List<Veiculo> veiculos = veiculoRepository.findByClienteIdAndAtivoTrue(usuario.getCliente().getId());
        return veiculos.stream()
            .map(VeiculoResponse::fromEntity)
            .toList();
    }
    
    public List<Veiculo> listarVeiculosPorCliente(Long clienteId) {
        return veiculoRepository.findByClienteIdAndAtivoTrue(clienteId);
    }
    
    public Page<VeiculoResponse> listarTodosVeiculosComPaginacao(String search, int page, int size, String sortBy, String sortDir) {
        Sort.Direction direction = sortDir.equalsIgnoreCase("ASC") ? Sort.Direction.ASC : Sort.Direction.DESC;
        Pageable pageable = PageRequest.of(page, size, Sort.by(direction, sortBy));
        
        Page<Veiculo> veiculos;
        if (search != null && !search.trim().isEmpty()) {
            veiculos = veiculoRepository.searchVeiculos(search, pageable);
        } else {
            veiculos = veiculoRepository.findByAtivoTrue(pageable);
        }
        
        return veiculos.map(VeiculoResponse::fromEntity);
    }
    
    public Page<Veiculo> listarTodosVeiculos(Pageable pageable) {
        return veiculoRepository.findByAtivoTrue(pageable);
    }
    
    public Page<Veiculo> buscarVeiculos(String search, Pageable pageable) {
        return veiculoRepository.searchVeiculos(search, pageable);
    }
    
    public VeiculoResponse buscarVeiculoPorId(Long id) {
        Veiculo veiculo = veiculoRepository.findById(id)
            .orElseThrow(() -> new RuntimeException("Veículo não encontrado"));
        return VeiculoResponse.fromEntity(veiculo);
    }
    
    public Veiculo buscarPorId(Long id) {
        return veiculoRepository.findById(id)
            .orElseThrow(() -> new RuntimeException("Veículo não encontrado"));
    }
    
    @Transactional
    public VeiculoResponse cadastrarVeiculo(VeiculoRequest request, Usuario usuario) {
        validarEDefinirClienteId(request, usuario);
        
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
        
        Veiculo savedVeiculo = veiculoRepository.save(veiculo);
        return VeiculoResponse.fromEntity(savedVeiculo);
    }
    
    @Transactional
    public VeiculoResponse atualizarVeiculo(Long id, VeiculoRequest request, Usuario usuario) {
        validarEDefinirClienteId(request, usuario);
        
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
        
        Veiculo savedVeiculo = veiculoRepository.save(veiculo);
        return VeiculoResponse.fromEntity(savedVeiculo);
    }
    
    @Transactional
    public void excluirVeiculo(Long id) {
        Veiculo veiculo = buscarPorId(id);
        if (ordemServicoRepository.existsByVeiculo_Id(id)) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Não é possível excluir o veículo: associado a ordens de serviço");
        }
        
        veiculoRepository.delete(veiculo);
    }
    
    private void validarEDefinirClienteId(VeiculoRequest request, Usuario usuario) {
        if (usuario.getRole() == Role.CLIENTE) {
            if (usuario.getCliente() == null) {
                throw new RuntimeException("Cliente não encontrado");
            }
            request.setClienteId(usuario.getCliente().getId());
        } else if (usuario.getRole() == Role.GERENTE) {
            if (request.getClienteId() == null) {
                throw new RuntimeException("Cliente deve ser informado");
            }
        }
    }

    public List<VeiculoResponse> listarMeusVeiculosParaUsuarioAtual() {
        try {
            Authentication auth = SecurityContextHolder.getContext().getAuthentication();
            if (auth == null) return java.util.List.of();
            Object principal = auth.getPrincipal();
            String username = null;
            if (principal instanceof com.mec.mec_backend.security.UserDetailsImpl ud) {
                username = ud.getUsername();
            }
            if (username == null) return java.util.List.of();
            Usuario usuario = usuarioService.buscarPorUsername(username);
            return listarMeusVeiculos(usuario);
        } catch (RuntimeException e) {
            log.warn("Erro ao obter usuário atual para listar veículos", e);
            return java.util.List.of();
        }
    }

    public VeiculoResponse cadastrarVeiculoParaUsuarioAtual(VeiculoRequest request) {
        try {
            Authentication auth = SecurityContextHolder.getContext().getAuthentication();
            if (auth == null) throw new RuntimeException("Usuário não autenticado");
            Object principal = auth.getPrincipal();
            if (!(principal instanceof com.mec.mec_backend.security.UserDetailsImpl ud)) throw new RuntimeException("Usuário inválido");
            Usuario usuario = usuarioService.buscarPorUsername(ud.getUsername());
            return cadastrarVeiculo(request, usuario);
        } catch (RuntimeException e) {
            throw e;
        }
    }

    public VeiculoResponse atualizarVeiculoParaUsuarioAtual(Long id, VeiculoRequest request) {
        try {
            Authentication auth = SecurityContextHolder.getContext().getAuthentication();
            if (auth == null) throw new RuntimeException("Usuário não autenticado");
            Object principal = auth.getPrincipal();
            if (!(principal instanceof com.mec.mec_backend.security.UserDetailsImpl ud)) throw new RuntimeException("Usuário inválido");
            Usuario usuario = usuarioService.buscarPorUsername(ud.getUsername());
            return atualizarVeiculo(id, request, usuario);
        } catch (RuntimeException e) {
            throw e;
        }
    }
}
