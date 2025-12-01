package com.mec.mec_backend.dto;

import java.math.BigDecimal;
import java.time.LocalDateTime;

import com.mec.mec_backend.model.OrdemServico;
import com.mec.mec_backend.model.enums.OrdemStatus;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class OrdemServicoResponse {
    private Long id;
    private String numeroOrdem;
    private ClienteSimple cliente;
    private VeiculoSimple veiculo;
    private BigDecimal valorTotal;
    private OrdemStatus status;
    private LocalDateTime dataInicio;
    private LocalDateTime dataConclusao;
    private String observacoes;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;
    private Long orcamentoId;

    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    public static class ClienteSimple {
        private Long id;
        private String nome;
        private String email;
        private String telefone;
    }

    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    public static class VeiculoSimple {
        private Long id;
        private String placa;
        private String marca;
        private String modelo;
    }

    public static OrdemServicoResponse fromEntity(OrdemServico ordem) {
        OrdemServicoResponse r = new OrdemServicoResponse();
        r.setId(ordem.getId());
        r.setNumeroOrdem(ordem.getNumeroOrdem());

        if (ordem.getCliente() != null) {
            ClienteSimple c = new ClienteSimple();
            c.setId(ordem.getCliente().getId());
            c.setNome(ordem.getCliente().getNome());
            c.setEmail(ordem.getCliente().getEmail());
            c.setTelefone(ordem.getCliente().getTelefone());
            r.setCliente(c);
        }

        if (ordem.getVeiculo() != null) {
            VeiculoSimple v = new VeiculoSimple();
            v.setId(ordem.getVeiculo().getId());
            v.setPlaca(ordem.getVeiculo().getPlaca());
            v.setMarca(ordem.getVeiculo().getMarca());
            v.setModelo(ordem.getVeiculo().getModelo());
            r.setVeiculo(v);
        }

        r.setValorTotal(ordem.getValorTotal());
        r.setStatus(ordem.getStatus());
        r.setDataInicio(ordem.getDataInicio());
        r.setDataConclusao(ordem.getDataConclusao());
        r.setObservacoes(ordem.getObservacoes());
        r.setCreatedAt(ordem.getCreatedAt());
        r.setUpdatedAt(ordem.getUpdatedAt());
        if (ordem.getOrcamento() != null) {
            r.setOrcamentoId(ordem.getOrcamento().getId());
        }
        return r;
    }
}

