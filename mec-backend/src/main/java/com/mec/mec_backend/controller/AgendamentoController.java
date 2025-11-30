package com.mec.mec_backend.controller;

import java.util.List;

import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.mec.mec_backend.dto.AgendamentoRequest;
import com.mec.mec_backend.dto.AgendamentoResponse;
import com.mec.mec_backend.service.AgendamentoService;

import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;

@RestController
@RequestMapping("/api/agendamentos")
@RequiredArgsConstructor
public class AgendamentoController {

    private final AgendamentoService agendamentoService;

    @GetMapping("/{id}")
    @PreAuthorize("hasRole('GERENTE') or @permissionService.isAgendamentoOwner(#id)")
    public ResponseEntity<AgendamentoResponse> getById(@PathVariable Long id) {
        return ResponseEntity.ok(agendamentoService.buscarPorId(id));
    }

    @GetMapping("/minhas")
    @PreAuthorize("hasRole('CLIENTE')")
    public ResponseEntity<List<AgendamentoResponse>> minhas() {
        return ResponseEntity.ok(agendamentoService.listarMinhasParaUsuario());
    }

    @PostMapping
    @PreAuthorize("hasRole('CLIENTE')")
    public ResponseEntity<AgendamentoResponse> createForClient(@Valid @RequestBody AgendamentoRequest payload) {
        return ResponseEntity.ok(agendamentoService.createForClientAsCurrentUser(payload));
    }

    @PostMapping("/manager")
    @PreAuthorize("hasRole('GERENTE')")
    public ResponseEntity<AgendamentoResponse> createForManager(@Valid @RequestBody AgendamentoRequest payload) {
        return ResponseEntity.ok(agendamentoService.createForManager(payload));
    }

    @GetMapping
    @PreAuthorize("hasRole('GERENTE')")
    public ResponseEntity<org.springframework.data.domain.Page<AgendamentoResponse>> listarParaGerente(
            @org.springframework.format.annotation.DateTimeFormat(iso = org.springframework.format.annotation.DateTimeFormat.ISO.DATE) @org.springframework.web.bind.annotation.RequestParam(value = "date", required = false) java.time.LocalDate date,
            @org.springframework.format.annotation.DateTimeFormat(iso = org.springframework.format.annotation.DateTimeFormat.ISO.DATE) @org.springframework.web.bind.annotation.RequestParam(value = "startDate", required = false) java.time.LocalDate startDate,
            @org.springframework.format.annotation.DateTimeFormat(iso = org.springframework.format.annotation.DateTimeFormat.ISO.DATE) @org.springframework.web.bind.annotation.RequestParam(value = "endDate", required = false) java.time.LocalDate endDate,
            @org.springframework.web.bind.annotation.RequestParam(value = "clienteId", required = false) Long clienteId,
            @org.springframework.web.bind.annotation.RequestParam(value = "page", defaultValue = "0") int page,
            @org.springframework.web.bind.annotation.RequestParam(value = "size", defaultValue = "10") int size,
            @org.springframework.web.bind.annotation.RequestParam(value = "sortBy", defaultValue = "id") String sortBy,
            @org.springframework.web.bind.annotation.RequestParam(value = "sortDir", defaultValue = "DESC") String sortDir) {

        if (startDate != null && endDate != null) {
            return ResponseEntity.ok(agendamentoService.listarParaGerentePaged(startDate, endDate, clienteId, page, size, sortBy, sortDir));
        }

        java.time.LocalDate d = date == null ? java.time.LocalDate.now() : date;
        return ResponseEntity.ok(agendamentoService.listarParaGerentePaged(d, d, clienteId, page, size, sortBy, sortDir));
    }

    @GetMapping("/availability")
    @PreAuthorize("hasRole('CLIENTE') or hasRole('GERENTE')")
    public ResponseEntity<java.util.List<com.mec.mec_backend.dto.AgendamentoAvailability>> availability(
            @org.springframework.format.annotation.DateTimeFormat(iso = org.springframework.format.annotation.DateTimeFormat.ISO.DATE) @org.springframework.web.bind.annotation.RequestParam(value = "start") java.time.LocalDate start,
            @org.springframework.format.annotation.DateTimeFormat(iso = org.springframework.format.annotation.DateTimeFormat.ISO.DATE) @org.springframework.web.bind.annotation.RequestParam(value = "end") java.time.LocalDate end) {
        return ResponseEntity.ok(agendamentoService.getAvailability(start, end));
    }

    @PostMapping("/{id}/cancel")
    @PreAuthorize("hasRole('GERENTE') or @permissionService.isAgendamentoOwner(#id)")
    public ResponseEntity<AgendamentoResponse> cancel(@PathVariable Long id) {
        return ResponseEntity.ok(agendamentoService.cancelAgendamentoAsCurrentUser(id));
    }

    @PostMapping("/{id}/finalize")
    @PreAuthorize("hasRole('GERENTE')")
    public ResponseEntity<AgendamentoResponse> finalize(@PathVariable Long id) {
        return ResponseEntity.ok(agendamentoService.finalizeAgendamento(id));
    }

    

}
