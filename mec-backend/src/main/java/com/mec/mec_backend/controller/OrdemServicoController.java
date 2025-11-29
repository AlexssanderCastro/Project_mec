package com.mec.mec_backend.controller;

import java.util.List;

import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;
import lombok.extern.slf4j.Slf4j;

import com.mec.mec_backend.dto.OrdemServicoRequest;
import com.mec.mec_backend.dto.OrdemServicoResponse;
import com.mec.mec_backend.service.OrdemServicoService;
import com.mec.mec_backend.repository.UsuarioRepository;
import com.mec.mec_backend.repository.ClienteRepository;
import com.mec.mec_backend.model.Usuario;
import com.mec.mec_backend.model.Role;
import com.mec.mec_backend.model.OrdemStatus;
import java.util.stream.Collectors;
// removed unused imports

import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;

@RestController
@Slf4j
@RequestMapping("/api/ordens")
@RequiredArgsConstructor
public class OrdemServicoController {

    private final OrdemServicoService ordemServicoService;
    private final UsuarioRepository usuarioRepository;
    private final ClienteRepository clienteRepository;
    // no extra repositories required here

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
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        String username = auth != null ? auth.getName() : null;
        if (username == null) {
            return ResponseEntity.ok(java.util.List.of());
        }
        Usuario u = usuarioRepository.findByUsername(username).orElse(null);
        if (u == null) return ResponseEntity.ok(java.util.List.of());
        if (u.getRole() == Role.GERENTE) {
            return ResponseEntity.ok(ordemServicoService.listarTodos());
        }
        var clienteOpt = clienteRepository.findByUsuario(u);
        if (clienteOpt.isEmpty()) return ResponseEntity.ok(java.util.List.of());
        var cliente = clienteOpt.get();
        var list = ordemServicoService.listarPorCliente(cliente.getId());
        // For cliente role: hide orders that are still CRIADA and have no useful data (drafts)
        var filtered = list.stream().filter(s -> {
            // For clients, always hide orders that are still CRIADA
            boolean keep = s.getStatus() != OrdemStatus.CRIADA;
            // debug log
            try {
                log.info("[ordens/minhas] Order {} status={} veiculo={} orcamentoId={} observacoesPresent={} valorTotalPresent={} -> keep={}",
                        s.getId(), s.getStatus(), s.getVeiculo() != null ? s.getVeiculo().getId() : null,
                        s.getOrcamentoId(), s.getObservacoes() != null && !s.getObservacoes().trim().isEmpty(), s.getValorTotal() != null, keep);
            } catch (Exception e) {
                // ignore logging errors
            }
            return keep;
        }).collect(Collectors.toList());
        return ResponseEntity.ok(filtered);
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
    public ResponseEntity<java.util.List<com.mec.mec_backend.dto.OrdemHistoricoResponse>> getHistorico(@PathVariable Long id) {
        var list = ordemServicoService.listarHistorico(id).stream()
                .map(com.mec.mec_backend.dto.OrdemHistoricoResponse::fromEntity)
                .toList();
        return ResponseEntity.ok(list);
    }

    @PostMapping("/{id}/historico")
    @PreAuthorize("hasRole('GERENTE') or @permissionService.isOrdemOwner(#id)")
    public ResponseEntity<com.mec.mec_backend.dto.OrdemHistoricoResponse> addHistorico(@PathVariable Long id,
            @RequestBody(required = false) String detalhes) {
        com.mec.mec_backend.model.OrdemHistorico saved = ordemServicoService.adicionarHistorico(id, "MANUAL", detalhes);
        return ResponseEntity.ok(com.mec.mec_backend.dto.OrdemHistoricoResponse.fromEntity(saved));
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

