package com.mec.mec_backend.config;

import java.math.BigDecimal;

import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

import com.mec.mec_backend.model.Cliente;
import com.mec.mec_backend.model.Funcionario;
import com.mec.mec_backend.model.Orcamento;
import com.mec.mec_backend.model.OrdemServico;
import com.mec.mec_backend.model.enums.OrdemStatus;
import com.mec.mec_backend.model.Produto;
import com.mec.mec_backend.model.Role;
import com.mec.mec_backend.model.Usuario;
import com.mec.mec_backend.model.Veiculo;
import com.mec.mec_backend.model.enums.AgendamentoStatus;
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
    }
}
