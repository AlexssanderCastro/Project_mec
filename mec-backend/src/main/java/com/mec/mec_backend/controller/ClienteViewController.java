package com.mec.mec_backend.controller;

import org.springframework.stereotype.Controller;
import org.springframework.ui.Model;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;

import com.mec.mec_backend.service.ClienteService;
import com.mec.mec_backend.repository.VeiculoRepository;

import lombok.RequiredArgsConstructor;

@Controller
@RequestMapping("/clientes")
@RequiredArgsConstructor
public class ClienteViewController {
    
    private final ClienteService clienteService;
    private final VeiculoRepository veiculoRepository;
    
    /**
     * Página de listagem de clientes
     * Acesse em: http://localhost:8080/clientes
     */
    @GetMapping
    public String listarClientes(
            @RequestParam(required = false) String q, 
            Model model) {
        
        if (q != null && !q.isBlank()) {
            model.addAttribute("clientes", clienteService.listarClientes(q));
            model.addAttribute("busca", q);
        } else {
            model.addAttribute("clientes", clienteService.listarClientes());
        }
        
        return "clientes/lista";
    }
    
    /**
     * Página de detalhes do cliente
     * Acesse em: http://localhost:8080/clientes/{id}
     */
    @GetMapping("/{id}")
    public String detalhesCliente(@PathVariable Long id, Model model) {
        model.addAttribute("cliente", clienteService.buscarPorId(id));
        model.addAttribute("veiculos", veiculoRepository.findByClienteIdAndAtivoTrue(id));
        return "clientes/detalhes";
    }
}
