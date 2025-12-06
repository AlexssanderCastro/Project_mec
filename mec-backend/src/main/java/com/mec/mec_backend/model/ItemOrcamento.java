package com.mec.mec_backend.model;

import java.math.BigDecimal;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.PrePersist;
import jakarta.persistence.PreUpdate;
import jakarta.persistence.Table;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Entity
@Table(name = "itens_orcamento")
@Data
@NoArgsConstructor
@AllArgsConstructor
public class ItemOrcamento {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @NotNull(message = "O orçamento é obrigatório")
    @ManyToOne
    @JoinColumn(name = "orcamento_id", nullable = false)
    @JsonIgnoreProperties({"itens"})
    private Orcamento orcamento;

    @ManyToOne
    @JoinColumn(name = "produto_id")
    private Produto produto;

    @NotBlank(message = "A descrição é obrigatória")
    @Size(min = 3, max = 1000, message = "A descrição deve ter entre 3 e 1000 caracteres")
    @Column(length = 1000, nullable = false)
    private String descricao;

    @NotNull(message = "O valor unitário é obrigatório")
    @DecimalMin(value = "0.01", message = "O valor unitário deve ser maior que zero")
    @Column(name = "valor_unitario", precision = 12, scale = 2, nullable = false)
    private BigDecimal valorUnitario = BigDecimal.ZERO;

    @NotNull(message = "A quantidade é obrigatória")
    @Min(value = 1, message = "A quantidade deve ser no mínimo 1")
    @Column(nullable = false)
    private Integer quantidade = 1;

    @Column(name = "subtotal", precision = 12, scale = 2)
    private BigDecimal subtotal = BigDecimal.ZERO;

    @Column(name = "custo_unitario", precision = 12, scale = 2)
    private BigDecimal custoUnitario = BigDecimal.ZERO;

    @PrePersist
    @PreUpdate
    public void calcularSubtotal() {
        if (valorUnitario == null) {
            valorUnitario = BigDecimal.ZERO;
        }
        if (quantidade == null) {
            quantidade = 0;
        }
        this.subtotal = valorUnitario.multiply(new BigDecimal(quantidade));
    }
}

