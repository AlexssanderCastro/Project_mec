package com.mec.mec_backend.dto;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;
import java.util.stream.Collectors;

import com.mec.mec_backend.model.Orcamento;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class OrcamentoResponse {
    private Long id;
    private Long clienteId;
    private Long veiculoId;
    private BigDecimal maoDeObra;
    private BigDecimal desconto;
    private BigDecimal impostos;
    private BigDecimal valorTotal;
    private String diagnostico;
    private String status;
    private List<ItemOrcamentoResponse> itens;
    private LocalDateTime submittedAt;
    private LocalDateTime approvedAt;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;

    public static OrcamentoResponse fromEntity(Orcamento o) {
        OrcamentoResponse r = new OrcamentoResponse();
        r.setId(o.getId());
        if (o.getCliente() != null) r.setClienteId(o.getCliente().getId());
        if (o.getVeiculo() != null) r.setVeiculoId(o.getVeiculo().getId());
        r.setMaoDeObra(o.getMaoDeObra());
        r.setDesconto(o.getDesconto());
        r.setImpostos(o.getImpostos());
        r.setValorTotal(o.getValorTotal());
        r.setDiagnostico(o.getDiagnostico());
        // derive a simple status for the orçamento based on submittedAt / approvedAt
        if (o.getApprovedAt() != null) {
            r.setStatus("APROVADO");
        } else if (o.getSubmittedAt() != null) {
            r.setStatus("SUBMETIDO_PARA_CONFIRMACAO");
        } else {
            r.setStatus("CRIADO");
        }
        if (o.getItens() != null) {
            r.setItens(o.getItens().stream().map(ItemOrcamentoResponse::fromEntity).collect(Collectors.toList()));
        }
        r.setSubmittedAt(o.getSubmittedAt());
        r.setApprovedAt(o.getApprovedAt());
        r.setCreatedAt(o.getCreatedAt());
        r.setUpdatedAt(o.getUpdatedAt());
        return r;
    }
}

