package com.mec.mec_backend.service;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.LocalTime;
import java.util.List;
import java.util.stream.Collectors;

import org.springframework.http.HttpStatus;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import com.mec.mec_backend.dto.AgendamentoRequest;
import com.mec.mec_backend.dto.AgendamentoResponse;
import com.mec.mec_backend.model.Agendamento;
import com.mec.mec_backend.model.enums.AgendamentoStatus;
import com.mec.mec_backend.model.Cliente;
import com.mec.mec_backend.model.Veiculo;
import com.mec.mec_backend.repository.AgendamentoRepository;
import com.mec.mec_backend.repository.ClienteRepository;
import com.mec.mec_backend.repository.VeiculoRepository;

import jakarta.transaction.Transactional;
import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class AgendamentoService {

    private final AgendamentoRepository agendamentoRepository;
    private final ClienteRepository clienteRepository;
    private final VeiculoRepository veiculoRepository;

    public AgendamentoResponse buscarPorId(Long id) {
        var opt = agendamentoRepository.findById(id);
        if (opt.isEmpty()) throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Agendamento não encontrado");
        return toResponse(opt.get());
    }

    public List<AgendamentoResponse> listarPorCliente(Long clienteId) {
        var list = agendamentoRepository.findAll().stream()
                .filter(a -> a.getCliente() != null && a.getCliente().getId().equals(clienteId))
                .collect(Collectors.toList());
        return list.stream().map(this::toResponse).collect(Collectors.toList());
    }

    public java.util.List<AgendamentoResponse> listarMinhasParaUsuario() {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        if (auth == null) return java.util.List.of();
        Object principal = auth.getPrincipal();
        Long usuarioId = null;
        if (principal instanceof com.mec.mec_backend.security.UserDetailsImpl ud) {
            usuarioId = ud.getId();
        }
        if (usuarioId == null) return java.util.List.of();
        var opt = clienteRepository.findByUsuarioId(usuarioId);
        if (opt.isEmpty()) return java.util.List.of();
        var cliente = opt.get();
        return listarPorCliente(cliente.getId());
    }

    @Transactional
    public AgendamentoResponse createForClient(AgendamentoRequest req, Long usuarioId) {
        Cliente cliente = clienteRepository.findByUsuarioId(usuarioId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.BAD_REQUEST, "Cliente não encontrado para usuário"));

        Veiculo veiculo = veiculoRepository.findById(req.getVeiculoId())
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.BAD_REQUEST, "Veículo não encontrado"));

        if (veiculo.getCliente() == null || !veiculo.getCliente().getId().equals(cliente.getId())) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Veículo não pertence ao cliente autenticado");
        }

        enforceDailyLimit(req.getDataAgendada());

        Agendamento a = new Agendamento();
        a.setCliente(cliente);
        a.setVeiculo(veiculo);
        a.setTipoServico(req.getTipoServico());
        a.setDataAgendada(req.getDataAgendada());
        a.setStatus(AgendamentoStatus.AGENDADO);

        var saved = agendamentoRepository.save(a);
        return toResponse(saved);
    }

    @Transactional
    public AgendamentoResponse createForManager(AgendamentoRequest req) {
        if (req.getClienteId() == null) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "clienteId é necessário para criação por gerente");
        }
        Cliente cliente = clienteRepository.findById(req.getClienteId())
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.BAD_REQUEST, "Cliente não encontrado"));

        Veiculo veiculo = veiculoRepository.findById(req.getVeiculoId())
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.BAD_REQUEST, "Veículo não encontrado"));

        if (veiculo.getCliente() == null || !veiculo.getCliente().getId().equals(cliente.getId())) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Veículo não pertence ao cliente informado");
        }

        enforceDailyLimit(req.getDataAgendada());

        Agendamento a = new Agendamento();
        a.setCliente(cliente);
        a.setVeiculo(veiculo);
        a.setTipoServico(req.getTipoServico());
        a.setDataAgendada(req.getDataAgendada());
        a.setStatus(AgendamentoStatus.AGENDADO);

        var saved = agendamentoRepository.save(a);
        return toResponse(saved);
    }

    @Transactional
    public AgendamentoResponse cancelarAgendamento(Long id) {
        var opt = agendamentoRepository.findById(id);
        if (opt.isEmpty()) throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Agendamento não encontrado");
        var a = opt.get();
        a.setStatus(AgendamentoStatus.CANCELADO);
        agendamentoRepository.save(a);
        return toResponse(a);
    }

    @Transactional
    public AgendamentoResponse finalizarAgendamento(Long id) {
        var opt = agendamentoRepository.findById(id);
        if (opt.isEmpty()) throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Agendamento não encontrado");
        var a = opt.get();
        a.setStatus(AgendamentoStatus.FINALIZADO);
        agendamentoRepository.save(a);
        return toResponse(a);
    }

    public java.util.List<AgendamentoResponse> listarParaGerente(java.time.LocalDate date, String horaInicio, String horaFim, Long clienteId) {
        java.time.LocalDateTime start = java.time.LocalDateTime.of(date, java.time.LocalTime.MIN);
        java.time.LocalDateTime end = start.plusDays(1);

        var list = agendamentoRepository.findByDataAgendadaBetween(start, end);

        if (horaInicio != null && horaInicio.trim().length() > 0) {
            java.time.LocalTime inicio = java.time.LocalTime.parse(horaInicio);
            java.time.LocalTime fim = horaFim != null && horaFim.trim().length() > 0 ? java.time.LocalTime.parse(horaFim) : java.time.LocalTime.MAX;
            list = list.stream().filter(a -> {
                var t = a.getDataAgendada().toLocalTime();
                return !t.isBefore(inicio) && !t.isAfter(fim);
            }).collect(Collectors.toList());
        }

        if (clienteId != null) {
            list = list.stream().filter(a -> a.getCliente() != null && a.getCliente().getId().equals(clienteId)).collect(Collectors.toList());
        }

        return list.stream().map(this::toResponse).collect(Collectors.toList());
    }

    public java.util.List<AgendamentoResponse> listarParaGerenteRange(java.time.LocalDate startDate, java.time.LocalDate endDate, String horaInicio, String horaFim, Long clienteId) {
        java.time.LocalDateTime start = java.time.LocalDateTime.of(startDate, java.time.LocalTime.MIN);
        java.time.LocalDateTime end = java.time.LocalDateTime.of(endDate.plusDays(1), java.time.LocalTime.MIN);

        var list = agendamentoRepository.findByDataAgendadaBetween(start, end);

        if (horaInicio != null && horaInicio.trim().length() > 0) {
            java.time.LocalTime inicio = java.time.LocalTime.parse(horaInicio);
            java.time.LocalTime fim = horaFim != null && horaFim.trim().length() > 0 ? java.time.LocalTime.parse(horaFim) : java.time.LocalTime.MAX;
            list = list.stream().filter(a -> {
                var t = a.getDataAgendada().toLocalTime();
                return !t.isBefore(inicio) && !t.isAfter(fim);
            }).collect(Collectors.toList());
        }

        if (clienteId != null) {
            list = list.stream().filter(a -> a.getCliente() != null && a.getCliente().getId().equals(clienteId)).collect(Collectors.toList());
        }

        return list.stream().map(this::toResponse).collect(Collectors.toList());
    }

    public org.springframework.data.domain.Page<AgendamentoResponse> listarParaGerentePaged(java.time.LocalDate startDate, java.time.LocalDate endDate, Long clienteId, int page, int size, String sortBy, String sortDir) {
        java.time.LocalDateTime start = java.time.LocalDateTime.of(startDate, java.time.LocalTime.MIN);
        java.time.LocalDateTime end = java.time.LocalDateTime.of(endDate.plusDays(1), java.time.LocalTime.MIN);

        org.springframework.data.domain.Sort.Direction direction = "desc".equalsIgnoreCase(sortDir) ? org.springframework.data.domain.Sort.Direction.DESC : org.springframework.data.domain.Sort.Direction.ASC;
        String sortField = "id".equals(sortBy) ? "id" : ("data".equals(sortBy) ? "dataAgendada" : ("cliente".equals(sortBy) ? "cliente.nome" : "id"));
        org.springframework.data.domain.Pageable pageable = org.springframework.data.domain.PageRequest.of(Math.max(0, page), Math.max(1, size), org.springframework.data.domain.Sort.by(direction, sortField));

        org.springframework.data.domain.Page<com.mec.mec_backend.model.Agendamento> pageResult;
        if (clienteId != null) {
            pageResult = agendamentoRepository.findByDataAgendadaBetweenAndClienteId(start, end, clienteId, pageable);
        } else {
            pageResult = agendamentoRepository.findByDataAgendadaBetween(start, end, pageable);
        }

        return pageResult.map(this::toResponse);
    }

    public java.util.List<com.mec.mec_backend.dto.AgendamentoAvailability> getAvailability(java.time.LocalDate start, java.time.LocalDate end) {
        java.time.LocalDateTime s = java.time.LocalDateTime.of(start, java.time.LocalTime.MIN);
        java.time.LocalDateTime e = java.time.LocalDateTime.of(end.plusDays(1), java.time.LocalTime.MIN);

        var list = agendamentoRepository.findByDataAgendadaBetween(s, e);
        java.util.Map<java.time.LocalDate, Long> counts = list.stream()
                .collect(java.util.stream.Collectors.groupingBy(a -> a.getDataAgendada().toLocalDate(), java.util.stream.Collectors.counting()));

        java.util.List<com.mec.mec_backend.dto.AgendamentoAvailability> resp = new java.util.ArrayList<>();
        java.time.LocalDate cur = start;
        while (!cur.isAfter(end)) {
            long c = counts.getOrDefault(cur, 0L);
            resp.add(new com.mec.mec_backend.dto.AgendamentoAvailability(cur, c));
            cur = cur.plusDays(1);
        }
        return resp;
    }

    @Transactional
    public AgendamentoResponse cancelAgendamento(Long agendamentoId, Long usuarioId, boolean isManager) {
        var opt = agendamentoRepository.findById(agendamentoId);
        if (opt.isEmpty()) throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Agendamento não encontrado");
        var ag = opt.get();
        if (!isManager) {
            if (ag.getCliente() == null || ag.getCliente().getUsuario() == null || !ag.getCliente().getUsuario().getId().equals(usuarioId)) {
                throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Usuário não autorizado a cancelar este agendamento");
            }
        }
        ag.setStatus(AgendamentoStatus.CANCELADO);
        var saved = agendamentoRepository.save(ag);
        return toResponse(saved);
    }

    @Transactional
    public AgendamentoResponse cancelAgendamentoAsCurrentUser(Long agendamentoId) {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        Long usuarioId = null;
        boolean isManager = false;
        if (auth != null) {
            Object principal = auth.getPrincipal();
            if (principal instanceof com.mec.mec_backend.security.UserDetailsImpl ud) {
                usuarioId = ud.getId();
            }
            isManager = auth.getAuthorities().stream().anyMatch(g -> g.getAuthority().equals("ROLE_GERENTE"));
        }
        return cancelAgendamento(agendamentoId, usuarioId, isManager);
    }

    public AgendamentoResponse createForClientAsCurrentUser(AgendamentoRequest req) {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        Long usuarioId = null;
        if (auth != null) {
            Object principal = auth.getPrincipal();
            if (principal instanceof com.mec.mec_backend.security.UserDetailsImpl ud) {
                usuarioId = ud.getId();
            }
        }
        return createForClient(req, usuarioId);
    }

    @Transactional
    public AgendamentoResponse finalizeAgendamento(Long agendamentoId) {
        var opt = agendamentoRepository.findById(agendamentoId);
        if (opt.isEmpty()) throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Agendamento não encontrado");
        var ag = opt.get();
        ag.setStatus(AgendamentoStatus.FINALIZADO);
        var saved = agendamentoRepository.save(ag);
        return toResponse(saved);
    }

    private void enforceDailyLimit(LocalDateTime dataAgendada) {
        if (dataAgendada == null) throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "dataAgendada é obrigatória");
        LocalDate date = dataAgendada.toLocalDate();
        LocalDateTime start = LocalDateTime.of(date, LocalTime.MIN);
        LocalDateTime end = start.plusDays(1);
        long count = agendamentoRepository.countByDataAgendadaBetween(start, end);
        if (count >= 5) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Limite de agendamentos para o dia atingido (5)");
        }
    }

    private AgendamentoResponse toResponse(Agendamento a) {
        Long clienteId = a.getCliente() == null ? null : a.getCliente().getId();
        String clienteNome = a.getCliente() == null ? null : a.getCliente().getNome();
        String clienteEmail = a.getCliente() == null ? null : a.getCliente().getEmail();
        Long veiculoId = a.getVeiculo() == null ? null : a.getVeiculo().getId();
        String veiculoPlaca = a.getVeiculo() == null ? null : a.getVeiculo().getPlaca();
        String veiculoMarca = a.getVeiculo() == null ? null : a.getVeiculo().getMarca();
        String veiculoModelo = a.getVeiculo() == null ? null : a.getVeiculo().getModelo();

        AgendamentoResponse resp = new AgendamentoResponse();
        resp.setId(a.getId());
        resp.setClienteId(clienteId);
        resp.setClienteNome(clienteNome);
        resp.setClienteEmail(clienteEmail);
        resp.setVeiculoId(veiculoId);
        resp.setVeiculoPlaca(veiculoPlaca);
        resp.setVeiculoMarca(veiculoMarca);
        resp.setVeiculoModelo(veiculoModelo);
        resp.setTipoServico(a.getTipoServico());
        resp.setDataAgendada(a.getDataAgendada());
        resp.setStatus(a.getStatus());
        return resp;
    }

}
