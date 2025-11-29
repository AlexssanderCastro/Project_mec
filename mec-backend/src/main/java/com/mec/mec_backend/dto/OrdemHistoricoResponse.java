package com.mec.mec_backend.dto;

import java.time.LocalDateTime;

import com.mec.mec_backend.model.OrdemHistorico;

import lombok.Data;

@Data
public class OrdemHistoricoResponse {
    private Long id;
    private String acao;
    private String usuario;
    private String detalhes;
    private LocalDateTime createdAt;

    public static OrdemHistoricoResponse fromEntity(OrdemHistorico h) {
        OrdemHistoricoResponse r = new OrdemHistoricoResponse();
        r.setId(h.getId());
        r.setAcao(h.getAcao());
        r.setUsuario(h.getUsuario());
        r.setDetalhes(h.getDetalhes());
        r.setCreatedAt(h.getCreatedAt());
        return r;
    }
}
