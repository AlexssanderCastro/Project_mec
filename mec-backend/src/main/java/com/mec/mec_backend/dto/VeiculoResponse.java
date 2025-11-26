package com.mec.mec_backend.dto;

import java.time.LocalDateTime;

import com.mec.mec_backend.model.Veiculo;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class VeiculoResponse {
    private Long id;
    private ClienteSimpleResponse cliente;
    private String placa;
    private String marca;
    private String modelo;
    private Integer ano;
    private String cor;
    private String anoModelo;
    private String observacoes;
    private Boolean ativo;
    private LocalDateTime dataCriacao;
    private LocalDateTime dataAtualizacao;
    
    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    public static class ClienteSimpleResponse {
        private Long id;
        private String nome;
        private String email;
        private String telefone;
    }
    
    public static VeiculoResponse fromEntity(Veiculo veiculo) {
        VeiculoResponse response = new VeiculoResponse();
        response.setId(veiculo.getId());
        
        ClienteSimpleResponse clienteResponse = new ClienteSimpleResponse();
        clienteResponse.setId(veiculo.getCliente().getId());
        clienteResponse.setNome(veiculo.getCliente().getUsuario().getNome());
        clienteResponse.setEmail(veiculo.getCliente().getUsuario().getEmail());
        clienteResponse.setTelefone(veiculo.getCliente().getUsuario().getTelefone());
        response.setCliente(clienteResponse);
        
        response.setPlaca(veiculo.getPlaca());
        response.setMarca(veiculo.getMarca());
        response.setModelo(veiculo.getModelo());
        response.setAno(veiculo.getAno());
        response.setCor(veiculo.getCor());
        response.setAnoModelo(veiculo.getAnoModelo());
        response.setObservacoes(veiculo.getObservacoes());
        response.setAtivo(veiculo.getAtivo());
        response.setDataCriacao(veiculo.getDataCriacao());
        response.setDataAtualizacao(veiculo.getDataAtualizacao());
        
        return response;
    }
}
