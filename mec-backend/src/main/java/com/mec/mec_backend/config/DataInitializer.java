package com.mec.mec_backend.config;

import java.math.BigDecimal;

import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

import com.mec.mec_backend.model.Cliente;
import com.mec.mec_backend.model.Funcionario;
import com.mec.mec_backend.model.Orcamento;
import com.mec.mec_backend.model.OrdemServico;
import com.mec.mec_backend.model.Produto;
import com.mec.mec_backend.model.Role;
import com.mec.mec_backend.model.Usuario;
import com.mec.mec_backend.model.Veiculo;
import com.mec.mec_backend.model.enums.AgendamentoStatus;
import com.mec.mec_backend.model.enums.OrdemStatus;
import com.mec.mec_backend.repository.AgendamentoRepository;
import com.mec.mec_backend.repository.ClienteRepository;
import com.mec.mec_backend.repository.FuncionarioRepository;
import com.mec.mec_backend.repository.OrcamentoRepository;
import com.mec.mec_backend.repository.OrdemHistoricoRepository;
import com.mec.mec_backend.repository.OrdemServicoRepository;
import com.mec.mec_backend.repository.ProdutoRepository;
import com.mec.mec_backend.repository.UsuarioRepository;
import com.mec.mec_backend.repository.VeiculoRepository;

import lombok.RequiredArgsConstructor;

@Component
@RequiredArgsConstructor
public class DataInitializer implements CommandLineRunner {
    
    private final UsuarioRepository usuarioRepository;
    private final ClienteRepository clienteRepository;
    private final FuncionarioRepository funcionarioRepository;
    private final ProdutoRepository produtoRepository;
    private final VeiculoRepository veiculoRepository;
    private final OrcamentoRepository orcamentoRepository;
    private final OrdemServicoRepository ordemServicoRepository;
    private final OrdemHistoricoRepository ordemHistoricoRepository;
    private final AgendamentoRepository agendamentoRepository;
    private final PasswordEncoder passwordEncoder;

    @Override
    public void run(String... args) {
        if (usuarioRepository.count() == 0) {
            
            Usuario gerente = new Usuario();
            gerente.setUsername("gerente");
            gerente.setPassword(passwordEncoder.encode("gerente123"));
            gerente.setRole(Role.GERENTE);
            gerente.setAtivo(true);
            Usuario savedGerente = usuarioRepository.save(gerente);

            
            Funcionario funcGerente = new Funcionario();
            funcGerente.setUsuario(savedGerente);
            funcGerente.setNome("João Gerente");
            funcGerente.setEmail("gerente@mastercar.com");
            funcGerente.setTelefone("(11) 98888-8888");
            funcionarioRepository.save(funcGerente);

            
            Usuario mecanico = new Usuario();
            mecanico.setUsername("mecanico");
            mecanico.setPassword(passwordEncoder.encode("mecanico123"));
            mecanico.setRole(Role.MECANICO);
            mecanico.setAtivo(true);
            Usuario savedMecanico = usuarioRepository.save(mecanico);

            
            Funcionario funcMecanico = new Funcionario();
            funcMecanico.setUsuario(savedMecanico);
            funcMecanico.setNome("Carlos Mecânico");
            funcMecanico.setEmail("mecanico@mastercar.com");
            funcMecanico.setTelefone("(11) 97777-7777");
            funcionarioRepository.save(funcMecanico);

            
            Usuario cliente = new Usuario();
            cliente.setUsername("cliente");
            cliente.setPassword(passwordEncoder.encode("cliente123"));
            cliente.setRole(Role.CLIENTE);
            cliente.setAtivo(true);
            Usuario savedCliente = usuarioRepository.save(cliente);

            
            Cliente clienteReg = new Cliente();
            clienteReg.setUsuario(savedCliente);
            clienteReg.setNome("Maria Cliente");
            clienteReg.setEmail("maria@email.com");
            clienteReg.setTelefone("(11) 96666-6666");
            clienteRepository.save(clienteReg);

            System.out.println("===================================");
            System.out.println("Usuários de teste criados:");
            System.out.println("Gerente - user: gerente / senha: gerente123");
            System.out.println("Mecânico - user: mecanico / senha: mecanico123");
            System.out.println("Cliente - user: cliente / senha: cliente123");
            System.out.println("===================================");
        }
        
        if (produtoRepository.count() == 0) {
            Produto produto1 = new Produto();
            produto1.setCodigo("PAST-001");
            produto1.setNome("Pastilha de Freio Dianteira");
            produto1.setDescricao("Pastilha de freio cerâmica de alta performance para eixo dianteiro");
            produto1.setPrecoAtual(new BigDecimal("85.90"));
            produto1.setEstoqueAtual(25);
            produtoRepository.save(produto1);

            Produto produto2 = new Produto();
            produto2.setCodigo("OLEO-001");
            produto2.setNome("Óleo Motor Sintético 5W30");
            produto2.setDescricao("Óleo sintético de alta qualidade para motores modernos");
            produto2.setPrecoAtual(new BigDecimal("45.50"));
            produto2.setEstoqueAtual(50);
            produtoRepository.save(produto2);

            Produto produto3 = new Produto();
            produto3.setCodigo("FILTRO-001");
            produto3.setNome("Filtro de Óleo");
            produto3.setDescricao("Filtro de óleo original, compatível com diversos modelos");
            produto3.setPrecoAtual(new BigDecimal("28.90"));
            produto3.setEstoqueAtual(40);
            produtoRepository.save(produto3);

            Produto produto4 = new Produto();
            produto4.setCodigo("FILTRO-002");
            produto4.setNome("Filtro de Ar Condicionado");
            produto4.setDescricao("Filtro de cabine com carvão ativado");
            produto4.setPrecoAtual(new BigDecimal("35.00"));
            produto4.setEstoqueAtual(15);
            produtoRepository.save(produto4);

            Produto produto5 = new Produto();
            produto5.setCodigo("DISCO-001");
            produto5.setNome("Disco de Freio Dianteiro");
            produto5.setDescricao("Disco de freio ventilado, par");
            produto5.setPrecoAtual(new BigDecimal("180.00"));
            produto5.setEstoqueAtual(8);
            produtoRepository.save(produto5);

            Produto produto6 = new Produto();
            produto6.setCodigo("VELA-001");
            produto6.setNome("Vela de Ignição");
            produto6.setDescricao("Jogo de 4 velas de ignição iridium");
            produto6.setPrecoAtual(new BigDecimal("120.00"));
            produto6.setEstoqueAtual(30);
            produtoRepository.save(produto6);

            Produto produto7 = new Produto();
            produto7.setCodigo("CORREIA-001");
            produto7.setNome("Correia Dentada");
            produto7.setDescricao("Correia dentada original com kit completo");
            produto7.setPrecoAtual(new BigDecimal("250.00"));
            produto7.setEstoqueAtual(5);
            produtoRepository.save(produto7);

            Produto produto8 = new Produto();
            produto8.setNome("Fluído de Freio DOT 4");
            produto8.setDescricao("Fluído de freio de alta performance");
            produto8.setPrecoAtual(new BigDecimal("22.90"));
            produto8.setEstoqueAtual(20);
            produtoRepository.save(produto8);

            System.out.println("===================================");
            System.out.println("Produtos de exemplo criados: 8 produtos");
            System.out.println("===================================");
        }
        
        if (veiculoRepository.count() == 0) {
            Cliente cliente = clienteRepository.findAll().stream().findFirst().orElse(null);
            
            if (cliente != null) {
                Veiculo veiculo1 = new Veiculo();
                veiculo1.setCliente(cliente);
                veiculo1.setPlaca("ABC-1234");
                veiculo1.setMarca("Honda");
                veiculo1.setModelo("Civic");
                veiculo1.setAno(2020);
                veiculo1.setCor("Prata");
                veiculo1.setAnoModelo("2021");
                veiculo1.setObservacoes("Veículo em bom estado de conservação");
                veiculoRepository.save(veiculo1);

                Veiculo veiculo2 = new Veiculo();
                veiculo2.setCliente(cliente);
                veiculo2.setPlaca("XYZ-5678");
                veiculo2.setMarca("Toyota");
                veiculo2.setModelo("Corolla");
                veiculo2.setAno(2019);
                veiculo2.setCor("Branco");
                veiculo2.setAnoModelo("2020");
                veiculoRepository.save(veiculo2);

                Veiculo veiculo3 = new Veiculo();
                veiculo3.setCliente(cliente);
                veiculo3.setPlaca("DEF-9012");
                veiculo3.setMarca("Volkswagen");
                veiculo3.setModelo("Gol");
                veiculo3.setAno(2018);
                veiculo3.setCor("Vermelho");
                veiculo3.setAnoModelo("2018");
                veiculo3.setObservacoes("Necessita manutenção preventiva");
                veiculoRepository.save(veiculo3);

                System.out.println("===================================");
                System.out.println("Veículos de exemplo criados: 3 veículos");
                System.out.println("===================================");
            }
        }

        // Criar mais ordens e agendamentos variados para enriquecer visualização (sem duplicar demais)
        if (ordemServicoRepository.count() < 8) {
            java.util.List<Cliente> clientes = clienteRepository.findAll();
            java.util.List<Veiculo> veiculos = veiculoRepository.findAll();
            int created = 0;
            for (Cliente cl : clientes) {
                for (Veiculo vv : veiculos) {
                    if (created >= 3) break;
                    Orcamento o = new Orcamento();
                    o.setCliente(cl);
                    o.setVeiculo(vv);
                    // adicionar um item aleatório se disponível
                    produtoRepository.findAll().stream().findAny().ifPresent(p -> {
                        com.mec.mec_backend.model.ItemOrcamento it = new com.mec.mec_backend.model.ItemOrcamento();
                        it.setProduto(p);
                        it.setDescricao(p.getNome());
                        it.setQuantidade(1);
                        it.setValorUnitario(p.getPrecoAtual());
                        it.setOrcamento(o);
                        o.getItens().add(it);
                    });
                    o.setMaoDeObra(new BigDecimal("50.00"));
                    Orcamento saved = orcamentoRepository.save(o);

                    OrdemServico os = new OrdemServico();
                    os.setCliente(cl);
                    os.setVeiculo(vv);
                    os.setOrcamento(saved);
                    // variar status
                    OrdemStatus status = (created % 3 == 0) ? OrdemStatus.EM_ANDAMENTO : ((created % 3 == 1) ? OrdemStatus.EM_FINALIZACAO : OrdemStatus.CRIADA);
                    os.setStatus(status);
                    os.setObservacoes("Ordem adicional para visualização (status: " + status + ")");
                    OrdemServico savedOs = ordemServicoRepository.save(os);
                    saved.setOrdemServico(savedOs);
                    orcamentoRepository.save(saved);

                    com.mec.mec_backend.model.OrdemHistorico h = new com.mec.mec_backend.model.OrdemHistorico();
                    h.setOrdemServico(savedOs);
                    h.setAcao(status.name());
                    h.setDetalhes("Criado automaticamente para demonstração");
                    h.setUsuario("system");
                    h.setCreatedAt(java.time.LocalDateTime.now().minusDays(created));
                    ordemHistoricoRepository.save(h);

                    created++;
                }
                if (created >= 3) break;
            }
            System.out.println("===================================");
            System.out.println("Ordens adicionais em lote criadas: " + Math.min(3, ordemServicoRepository.count()));
            System.out.println("===================================");
        }

        if (agendamentoRepository.count() < 12) {
            java.util.List<Cliente> clientes = clienteRepository.findAll();
            java.util.List<Veiculo> veiculos = veiculoRepository.findAll();
            int createdA = 0;
            java.time.LocalDateTime base = java.time.LocalDateTime.now();
            for (Cliente cl : clientes) {
                for (Veiculo vv : veiculos) {
                    if (createdA >= 4) break;
                    com.mec.mec_backend.model.Agendamento a = new com.mec.mec_backend.model.Agendamento();
                    a.setCliente(cl);
                    a.setVeiculo(vv);
                    a.setTipoServico(createdA % 2 == 0 ? "Manutenção" : "Diagnóstico");
                    // criar alguns no passado e alguns no futuro
                    a.setDataAgendada(base.plusDays(createdA - 2));
                    // status alternado
                    a.setStatus((createdA % 3 == 0) ? AgendamentoStatus.FINALIZADO : ((createdA % 3 == 1) ? AgendamentoStatus.CANCELADO : AgendamentoStatus.AGENDADO));
                    agendamentoRepository.save(a);
                    createdA++;
                }
                if (createdA >= 4) break;
            }
            System.out.println("===================================");
            System.out.println("Agendamentos adicionais criados: " + Math.min(4, agendamentoRepository.count()));
            System.out.println("===================================");
        }

        // Adicionar mais ordens finalizadas e uma cancelada, se necessário
        if (ordemServicoRepository.count() < 12) {
            java.util.List<Cliente> clientes = clienteRepository.findAll();
            java.util.List<Veiculo> veiculos = veiculoRepository.findAll();
            int adicionais = 0;
            for (Cliente cl : clientes) {
                for (Veiculo vv : veiculos) {
                    if (adicionais >= 4) break; // 3 finalizadas + 1 cancelada

                    Orcamento orcNew = new Orcamento();
                    orcNew.setCliente(cl);
                    orcNew.setVeiculo(vv);
                    // usar produto qualquer
                    produtoRepository.findAll().stream().findAny().ifPresent(p -> {
                        com.mec.mec_backend.model.ItemOrcamento it = new com.mec.mec_backend.model.ItemOrcamento();
                        it.setProduto(p);
                        it.setDescricao(p.getNome());
                        it.setQuantidade(1);
                        it.setValorUnitario(p.getPrecoAtual());
                        it.setOrcamento(orcNew);
                        orcNew.getItens().add(it);
                    });
                    orcNew.setMaoDeObra(new BigDecimal("60.00"));
                    Orcamento savedOrcNew = orcamentoRepository.save(orcNew);

                    OrdemServico ordemNew = new OrdemServico();
                    ordemNew.setCliente(cl);
                    ordemNew.setVeiculo(vv);
                    ordemNew.setOrcamento(savedOrcNew);
                    // para as primeiras 3, marcar como FINALIZADA
                    if (adicionais < 3) {
                        ordemNew.setStatus(OrdemStatus.FINALIZADA);
                        ordemNew.setDataInicio(java.time.LocalDateTime.now().minusDays(10 + adicionais));
                        ordemNew.setDataConclusao(java.time.LocalDateTime.now().minusDays(7 + adicionais));
                        ordemNew.setObservacoes("Ordem exemplo FINALIZADA para visualização");
                    } else {
                        // a última será CANCELADA
                        ordemNew.setStatus(OrdemStatus.CANCELADA);
                        ordemNew.setObservacoes("Ordem exemplo CANCELADA para visualização");
                    }

                    OrdemServico savedOrdemNew = ordemServicoRepository.save(ordemNew);
                    savedOrcNew.setOrdemServico(savedOrdemNew);
                    orcamentoRepository.save(savedOrcNew);

                    com.mec.mec_backend.model.OrdemHistorico histNew = new com.mec.mec_backend.model.OrdemHistorico();
                    histNew.setOrdemServico(savedOrdemNew);
                    histNew.setAcao(savedOrdemNew.getStatus().name());
                    histNew.setDetalhes("Criado automaticamente para demonstração de status: " + savedOrdemNew.getStatus());
                    histNew.setUsuario("system");
                    histNew.setCreatedAt(java.time.LocalDateTime.now().minusDays(5 + adicionais));
                    ordemHistoricoRepository.save(histNew);

                    adicionais++;
                }
                if (adicionais >= 4) break;
            }
            System.out.println("===================================");
            System.out.println("Ordens finalizadas e canceladas adicionais criadas: " + Math.min(4, ordemServicoRepository.count()));
            System.out.println("===================================");
        }

        // Criar orçamentos, ordens de serviço e agendamentos de exemplo para testes
        if (orcamentoRepository.count() == 0 && produtoRepository.count() > 0 && clienteRepository.count() > 0) {
            Cliente clienteEx = clienteRepository.findAll().stream().findFirst().orElse(null);
            Veiculo veiculoEx = veiculoRepository.findAll().stream().findFirst().orElse(null);
            if (clienteEx != null && veiculoEx != null) {
                Orcamento orc = new Orcamento();
                orc.setCliente(clienteEx);
                orc.setVeiculo(veiculoEx);

                // adicionar itens do orçamento a partir de produtos existentes
                produtoRepository.findByCodigo("PAST-001").ifPresent(p -> {
                    com.mec.mec_backend.model.ItemOrcamento it = new com.mec.mec_backend.model.ItemOrcamento();
                    it.setProduto(p);
                    it.setDescricao(p.getNome());
                    it.setQuantidade(2);
                    it.setValorUnitario(p.getPrecoAtual());
                    it.setOrcamento(orc);
                    orc.getItens().add(it);
                });
                produtoRepository.findByCodigo("OLEO-001").ifPresent(p -> {
                    com.mec.mec_backend.model.ItemOrcamento it = new com.mec.mec_backend.model.ItemOrcamento();
                    it.setProduto(p);
                    it.setDescricao(p.getNome());
                    it.setQuantidade(1);
                    it.setValorUnitario(p.getPrecoAtual());
                    it.setOrcamento(orc);
                    orc.getItens().add(it);
                });

                orc.setMaoDeObra(new java.math.BigDecimal("120.00"));
                Orcamento savedOrc = orcamentoRepository.save(orc);

                // Criar ordem de serviço ligada ao orçamento
                OrdemServico ordem = new OrdemServico();
                ordem.setCliente(clienteEx);
                ordem.setVeiculo(veiculoEx);
                ordem.setOrcamento(savedOrc);
                ordem.setStatus(OrdemStatus.CRIADA);
                ordem.setObservacoes("Ordem criada automaticamente para testes");
                OrdemServico savedOrdem = ordemServicoRepository.save(ordem);

                // associar orcamento -> ordem e salvar novamente
                savedOrc.setOrdemServico(savedOrdem);
                orcamentoRepository.save(savedOrc);

                // adicionar histórico
                com.mec.mec_backend.model.OrdemHistorico hist = new com.mec.mec_backend.model.OrdemHistorico();
                hist.setOrdemServico(savedOrdem);
                hist.setAcao("CRIADA");
                hist.setDetalhes("Ordem criada automaticamente");
                hist.setUsuario("system");
                hist.setCreatedAt(java.time.LocalDateTime.now());
                ordemHistoricoRepository.save(hist);

                System.out.println("===================================");
                System.out.println("Ordem de serviço de exemplo criada: id=" + savedOrdem.getId());
                System.out.println("Orçamento de exemplo criado: id=" + savedOrc.getId());
                System.out.println("===================================");
            }
        }

        if (agendamentoRepository.count() == 0 && clienteRepository.count() > 0 && veiculoRepository.count() > 0) {
            Cliente c = clienteRepository.findAll().stream().findFirst().orElse(null);
            Veiculo v = veiculoRepository.findAll().stream().findFirst().orElse(null);
            if (c != null && v != null) {
                java.time.LocalDateTime now = java.time.LocalDateTime.now();
                for (int i = 1; i <= 3; i++) {
                    com.mec.mec_backend.model.Agendamento ag = new com.mec.mec_backend.model.Agendamento();
                    ag.setCliente(c);
                    ag.setVeiculo(v);
                    ag.setTipoServico(i == 1 ? "Troca de Óleo" : (i == 2 ? "Alinhamento" : "Freios"));
                    ag.setDataAgendada(now.plusDays(i));
                    ag.setStatus(AgendamentoStatus.AGENDADO);
                    agendamentoRepository.save(ag);
                }
                System.out.println("===================================");
                System.out.println("3 Agendamentos de exemplo criados para o cliente: " + c.getNome());
                System.out.println("===================================");
            }
        }

        // Adicionar exemplos adicionais: novo cliente com ordens e agendamentos, e mais ordens/agendamentos concluídos/cancelados
        if (clienteRepository.count() < 2 || ordemServicoRepository.count() < 5) {
            // Criar segundo cliente se não existir
            if (clienteRepository.count() < 2) {
                Usuario cliente2 = new Usuario();
                cliente2.setUsername("cliente2");
                cliente2.setPassword(passwordEncoder.encode("cliente2123"));
                cliente2.setRole(Role.CLIENTE);
                cliente2.setAtivo(true);
                Usuario savedCliente2User = usuarioRepository.save(cliente2);

                Cliente clienteReg2 = new Cliente();
                clienteReg2.setUsuario(savedCliente2User);
                clienteReg2.setNome("José Cliente");
                clienteReg2.setEmail("jose.cliente@email.com");
                clienteReg2.setTelefone("(11) 95555-5555");
                Cliente savedCliente2 = clienteRepository.save(clienteReg2);

                // Veículo para o segundo cliente
                Veiculo v2 = new Veiculo();
                v2.setCliente(savedCliente2);
                v2.setPlaca("GHI-3456");
                v2.setMarca("Ford");
                v2.setModelo("Ka");
                v2.setAno(2017);
                v2.setCor("Azul");
                veiculoRepository.save(v2);

                System.out.println("===================================");
                System.out.println("Cliente adicional criado: cliente2 / cliente2123");
                System.out.println("===================================");
            }

            // Criar ordens de serviço adicionais (finalizadas e canceladas) e seus históricos
            if (ordemServicoRepository.count() < 5) {
                Cliente anyCliente = clienteRepository.findAll().stream().findFirst().orElse(null);
                Veiculo anyVeiculo = veiculoRepository.findAll().stream().findFirst().orElse(null);
                if (anyCliente != null && anyVeiculo != null) {
                    // Ordem finalizada
                    Orcamento orc2 = new Orcamento();
                    orc2.setCliente(anyCliente);
                    orc2.setVeiculo(anyVeiculo);
                    produtoRepository.findByCodigo("VELA-001").ifPresent(p -> {
                        com.mec.mec_backend.model.ItemOrcamento it = new com.mec.mec_backend.model.ItemOrcamento();
                        it.setProduto(p);
                        it.setDescricao(p.getNome());
                        it.setQuantidade(4);
                        it.setValorUnitario(p.getPrecoAtual());
                        it.setOrcamento(orc2);
                        orc2.getItens().add(it);
                    });
                    orc2.setMaoDeObra(new BigDecimal("80.00"));
                    Orcamento savedOrc2 = orcamentoRepository.save(orc2);

                    OrdemServico ordemFinalizada = new OrdemServico();
                    ordemFinalizada.setCliente(anyCliente);
                    ordemFinalizada.setVeiculo(anyVeiculo);
                    ordemFinalizada.setOrcamento(savedOrc2);
                    ordemFinalizada.setStatus(OrdemStatus.FINALIZADA);
                    ordemFinalizada.setObservacoes("Ordem de serviço finalizada de exemplo");
                    OrdemServico savedOrdemFinal = ordemServicoRepository.save(ordemFinalizada);

                    savedOrc2.setOrdemServico(savedOrdemFinal);
                    orcamentoRepository.save(savedOrc2);

                    com.mec.mec_backend.model.OrdemHistorico histFinal = new com.mec.mec_backend.model.OrdemHistorico();
                    histFinal.setOrdemServico(savedOrdemFinal);
                    histFinal.setAcao("FINALIZADA");
                    histFinal.setDetalhes("Ordem finalizada automaticamente para visualização");
                    histFinal.setUsuario("system");
                    histFinal.setCreatedAt(java.time.LocalDateTime.now().minusDays(2));
                    ordemHistoricoRepository.save(histFinal);

                    // Ordem cancelada
                    Orcamento orc3 = new Orcamento();
                    orc3.setCliente(anyCliente);
                    orc3.setVeiculo(anyVeiculo);
                    produtoRepository.findByCodigo("DISCO-001").ifPresent(p -> {
                        com.mec.mec_backend.model.ItemOrcamento it = new com.mec.mec_backend.model.ItemOrcamento();
                        it.setProduto(p);
                        it.setDescricao(p.getNome());
                        it.setQuantidade(2);
                        it.setValorUnitario(p.getPrecoAtual());
                        it.setOrcamento(orc3);
                        orc3.getItens().add(it);
                    });
                    orc3.setMaoDeObra(new BigDecimal("150.00"));
                    Orcamento savedOrc3 = orcamentoRepository.save(orc3);

                    OrdemServico ordemCancelada = new OrdemServico();
                    ordemCancelada.setCliente(anyCliente);
                    ordemCancelada.setVeiculo(anyVeiculo);
                    ordemCancelada.setOrcamento(savedOrc3);
                    ordemCancelada.setStatus(OrdemStatus.CANCELADA);
                    ordemCancelada.setObservacoes("Ordem cancelada para testes");
                    OrdemServico savedOrdemCancel = ordemServicoRepository.save(ordemCancelada);

                    savedOrc3.setOrdemServico(savedOrdemCancel);
                    orcamentoRepository.save(savedOrc3);

                    com.mec.mec_backend.model.OrdemHistorico histCancel = new com.mec.mec_backend.model.OrdemHistorico();
                    histCancel.setOrdemServico(savedOrdemCancel);
                    histCancel.setAcao("CANCELADA");
                    histCancel.setDetalhes("Ordem cancelada automaticamente para visualização");
                    histCancel.setUsuario("system");
                    histCancel.setCreatedAt(java.time.LocalDateTime.now().minusDays(1));
                    ordemHistoricoRepository.save(histCancel);

                    System.out.println("===================================");
                    System.out.println("Ordens adicionais criadas (finalizada e cancelada)");
                    System.out.println("===================================");
                }
            }

            // Agendamentos adicionais (finalizados e cancelados) para visualização
            if (agendamentoRepository.count() < 10 && clienteRepository.count() > 0 && veiculoRepository.count() > 0) {
                Cliente cAny = clienteRepository.findAll().stream().findFirst().orElse(null);
                Veiculo vAny = veiculoRepository.findAll().stream().findFirst().orElse(null);
                if (cAny != null && vAny != null) {
                    com.mec.mec_backend.model.Agendamento agFinal = new com.mec.mec_backend.model.Agendamento();
                    agFinal.setCliente(cAny);
                    agFinal.setVeiculo(vAny);
                    agFinal.setTipoServico("Revisão Completa");
                    agFinal.setDataAgendada(java.time.LocalDateTime.now().minusDays(5));
                    agFinal.setStatus(AgendamentoStatus.FINALIZADO);
                    agendamentoRepository.save(agFinal);

                    com.mec.mec_backend.model.Agendamento agCancel = new com.mec.mec_backend.model.Agendamento();
                    agCancel.setCliente(cAny);
                    agCancel.setVeiculo(vAny);
                    agCancel.setTipoServico("Troca de óleo");
                    agCancel.setDataAgendada(java.time.LocalDateTime.now().minusDays(3));
                    agCancel.setStatus(AgendamentoStatus.CANCELADO);
                    agendamentoRepository.save(agCancel);

                    System.out.println("===================================");
                    System.out.println("Agendamentos adicionais (finalizado e cancelado) criados");
                    System.out.println("===================================");
                }
            }
        }
    }
}
