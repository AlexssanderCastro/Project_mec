package com.mec.mec_backend.dto;

import java.math.BigDecimal;

import com.mec.mec_backend.model.ItemOrcamento;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class ItemOrcamentoResponse {
    private Long id;
    private Long produtoId;
    private String descricao;
    private BigDecimal valorUnitario;
    private Integer quantidade;
    private BigDecimal subtotal;

    public static ItemOrcamentoResponse fromEntity(ItemOrcamento item) {
        ItemOrcamentoResponse r = new ItemOrcamentoResponse();
        r.setId(item.getId());
        if (item.getProduto() != null) {
            r.setProdutoId(item.getProduto().getId());
        }
        r.setDescricao(item.getDescricao());
        r.setValorUnitario(item.getValorUnitario());
        r.setQuantidade(item.getQuantidade());
        r.setSubtotal(item.getSubtotal());
        return r;
    }
}

