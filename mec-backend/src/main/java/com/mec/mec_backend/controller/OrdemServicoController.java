package com.mec.mec_backend.controller;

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
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import com.mec.mec_backend.dto.OrdemHistoricoResponse;
import com.mec.mec_backend.dto.OrdemServicoRequest;
import com.mec.mec_backend.dto.OrdemServicoResponse;
import com.mec.mec_backend.model.OrdemHistorico;
import com.mec.mec_backend.service.OrdemServicoService;

import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;

@RestController
@Slf4j
@RequestMapping("/api/ordens")
@RequiredArgsConstructor
public class OrdemServicoController {

    private final OrdemServicoService ordemServicoService;

    @GetMapping("/{id}")
    @PreAuthorize("hasRole('GERENTE') or @permissionService.isOrdemOwner(#id)")
    public ResponseEntity<OrdemServicoResponse> getById(@PathVariable Long id) {
        return ResponseEntity.ok(ordemServicoService.buscarPorId(id));
    }

    @GetMapping("/cliente/{clienteId}")
    @PreAuthorize("hasRole('GERENTE')")
    public ResponseEntity<List<OrdemServicoResponse>> listByCliente(@PathVariable Long clienteId) {
        return ResponseEntity.ok(ordemServicoService.listarPorCliente(clienteId));
    }

    @GetMapping
    @PreAuthorize("hasRole('GERENTE')")
    public ResponseEntity<List<OrdemServicoResponse>> listAll() {
        return ResponseEntity.ok(ordemServicoService.listarTodos());
    }

    @GetMapping("/minhas")
    @PreAuthorize("hasRole('CLIENTE') or hasRole('GERENTE')")
    public ResponseEntity<List<OrdemServicoResponse>> listMine() {
        return ResponseEntity.ok(ordemServicoService.listarMinhasParaUsuario());
    }

    @PostMapping
    @PreAuthorize("hasRole('GERENTE')")
    public ResponseEntity<OrdemServicoResponse> create(@RequestParam Long clienteId,
            @RequestParam(required = false) Long veiculoId, @Valid @RequestBody OrdemServicoRequest payload) {
        OrdemServicoResponse resp = ordemServicoService.criarOrdem(clienteId, veiculoId, payload);
        return ResponseEntity.ok(resp);
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasRole('GERENTE')")
    public ResponseEntity<OrdemServicoResponse> update(@PathVariable Long id,
            @Valid @RequestBody OrdemServicoRequest payload) {
        return ResponseEntity.ok(ordemServicoService.atualizarOrdem(id, payload));
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasRole('GERENTE')")
    public ResponseEntity<Void> delete(@PathVariable Long id) {
        ordemServicoService.excluirOrdem(id);
        return ResponseEntity.noContent().build();
    }

    @PostMapping("/{id}/cancelar")
    @PreAuthorize("hasRole('GERENTE') or (hasRole('CLIENTE') and @permissionService.isOrdemOwner(#id))")
    public ResponseEntity<OrdemServicoResponse> cancelar(@PathVariable Long id, @RequestBody(required = false) String motivo) {
        return ResponseEntity.ok(ordemServicoService.cancelarOrdem(id, motivo));
    }

    @PostMapping("/{id}/aprovar")
    @PreAuthorize("hasRole('GERENTE') or (hasRole('CLIENTE') and @permissionService.isOrdemOwner(#id))")
    public ResponseEntity<OrdemServicoResponse> aprovarEIniciar(@PathVariable Long id) {
        return ResponseEntity.ok(ordemServicoService.aprovarEIniciarOrdem(id));
    }

    @PostMapping("/{id}/finalizando")
    @PreAuthorize("hasRole('GERENTE')")
    public ResponseEntity<OrdemServicoResponse> marcarFinalizando(@PathVariable Long id) {
        return ResponseEntity.ok(ordemServicoService.marcarFinalizando(id));
    }

    @PostMapping("/{id}/concluir")
    @PreAuthorize("hasRole('GERENTE')")
    public ResponseEntity<OrdemServicoResponse> concluir(@PathVariable Long id) {
        return ResponseEntity.ok(ordemServicoService.concluirOrdem(id));
    }

    @GetMapping("/{id}/historico")
    @PreAuthorize("hasRole('GERENTE') or @permissionService.isOrdemOwner(#id)")
    public ResponseEntity<List<OrdemHistoricoResponse>> getHistorico(@PathVariable Long id) {
        var list = ordemServicoService.listarHistorico(id).stream()
                .map(OrdemHistoricoResponse::fromEntity)
                .toList();
        return ResponseEntity.ok(list);
    }

    @PostMapping("/{id}/historico")
    @PreAuthorize("hasRole('GERENTE') or @permissionService.isOrdemOwner(#id)")
    public ResponseEntity<OrdemHistoricoResponse> addHistorico(@PathVariable Long id,
            @RequestBody(required = false) String detalhes) {
        OrdemHistorico saved = ordemServicoService.adicionarHistorico(id, "MANUAL", detalhes);
        return ResponseEntity.ok(OrdemHistoricoResponse.fromEntity(saved));
    }

    @PostMapping("/{id}/submeter")
    @PreAuthorize("hasRole('GERENTE')")
    public ResponseEntity<OrdemServicoResponse> submeterParaAnalise(@PathVariable Long id) {
        return ResponseEntity.ok(ordemServicoService.submeterOrdem(id));
    }

    @PostMapping("/{id}/orcamento")
    @PreAuthorize("hasRole('GERENTE')")
    public ResponseEntity<OrdemServicoResponse> criarOrcamento(@PathVariable Long id) {
        return ResponseEntity.ok(ordemServicoService.criarOrcamentoParaOrdem(id));
    }

}

