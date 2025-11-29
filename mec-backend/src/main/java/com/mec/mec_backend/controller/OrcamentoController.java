package com.mec.mec_backend.controller;

import java.math.BigDecimal;
import java.util.List;

import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.mec.mec_backend.dto.ItemOrcamentoRequest;
import com.mec.mec_backend.dto.OrcamentoResponse;
import com.mec.mec_backend.service.OrcamentoService;

import jakarta.validation.Valid;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;
import lombok.RequiredArgsConstructor;

@RestController
@RequestMapping("/api/orcamentos")
@RequiredArgsConstructor
public class OrcamentoController {

    private final OrcamentoService orcamentoService;

    @GetMapping("/{id}")
    @PreAuthorize("hasRole('GERENTE')")
    public ResponseEntity<OrcamentoResponse> getById(@PathVariable Long id) {
        return ResponseEntity.ok(orcamentoService.buscarPorId(id));
    }

    @GetMapping("/cliente/{clienteId}")
    @PreAuthorize("hasRole('GERENTE')")
    public ResponseEntity<List<OrcamentoResponse>> listByCliente(@PathVariable Long clienteId) {
        return ResponseEntity.ok(orcamentoService.listarPorCliente(clienteId));
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasRole('GERENTE')")
    public ResponseEntity<OrcamentoResponse> updateOrcamento(@PathVariable Long id,
            @Valid @RequestBody OrcamentoUpdateRequest payload) {
        return ResponseEntity.ok(orcamentoService.updateOrcamento(id, payload.getItens(), payload.getMaoDeObra(), payload.getDesconto(), payload.getImpostos(), payload.getDiagnostico()));
    }

    @PostMapping("/{id}/items")
    @PreAuthorize("hasRole('GERENTE')")
    public ResponseEntity<OrcamentoResponse> addItem(@PathVariable Long id, @Valid @RequestBody ItemOrcamentoRequest req) {
        return ResponseEntity.ok(orcamentoService.addItem(id, req));
    }

    @PutMapping("/items/{itemId}")
    @PreAuthorize("hasRole('GERENTE')")
    public ResponseEntity<OrcamentoResponse> updateItem(@PathVariable Long itemId, @Valid @RequestBody ItemOrcamentoRequest req) {
        return ResponseEntity.ok(orcamentoService.updateItem(itemId, req));
    }

    @DeleteMapping("/items/{itemId}")
    @PreAuthorize("hasRole('GERENTE')")
    public ResponseEntity<OrcamentoResponse> removeItem(@PathVariable Long itemId) {
        return ResponseEntity.ok(orcamentoService.removeItem(itemId));
    }

    @PostMapping("/{id}/submit")
    @PreAuthorize("hasRole('GERENTE')")
    public ResponseEntity<OrcamentoResponse> submit(@PathVariable Long id, @RequestBody(required = false) OrcamentoUpdateRequest payload) {
        if (payload == null) {
            return ResponseEntity.ok(orcamentoService.submitOrcamento(id));
        }
        return ResponseEntity.ok(orcamentoService.submitOrcamento(id, payload.getItens(), payload.getMaoDeObra(), payload.getDesconto(), payload.getImpostos(), payload.getDiagnostico()));
    }

    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    public static class OrcamentoUpdateRequest {
        private List<ItemOrcamentoRequest> itens;
        private BigDecimal maoDeObra;
        private BigDecimal desconto;
        private BigDecimal impostos;
        private String diagnostico;
    }

}

