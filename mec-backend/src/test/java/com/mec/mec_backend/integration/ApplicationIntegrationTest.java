package com.mec.mec_backend.integration;

import java.time.LocalDate;
import java.time.LocalDateTime;

import static org.hamcrest.Matchers.greaterThanOrEqualTo;
import static org.hamcrest.Matchers.hasSize;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.MvcResult;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.delete;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.patch;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.mec.mec_backend.model.Cliente;
import com.mec.mec_backend.model.Funcionario;
import com.mec.mec_backend.model.Produto;
import com.mec.mec_backend.model.Role;
import com.mec.mec_backend.model.Usuario;
import com.mec.mec_backend.model.Veiculo;
import com.mec.mec_backend.repository.ClienteRepository;
import com.mec.mec_backend.repository.FuncionarioRepository;
import com.mec.mec_backend.repository.ProdutoRepository;
import com.mec.mec_backend.repository.UsuarioRepository;
import com.mec.mec_backend.repository.VeiculoRepository;

@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("test")
class ApplicationIntegrationTest {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private ObjectMapper objectMapper;

    @Autowired
    private UsuarioRepository usuarioRepository;

    @Autowired
    private ClienteRepository clienteRepository;

    @Autowired
    private FuncionarioRepository funcionarioRepository;

    @Autowired
    private VeiculoRepository veiculoRepository;

    @Autowired
    private ProdutoRepository produtoRepository;

    @Autowired
    private PasswordEncoder passwordEncoder;

    @Autowired
    private JdbcTemplate jdbcTemplate;

    private String tokenGerente;
    private String tokenCliente;
    private String tokenMecanico;
    private Long clienteId;

    @BeforeEach
    void setUp() throws Exception {
        jdbcTemplate.execute("SET REFERENTIAL_INTEGRITY FALSE");
        jdbcTemplate.execute("DELETE FROM itens_orcamento");
        jdbcTemplate.execute("DELETE FROM ordem_historicos");
        jdbcTemplate.execute("DELETE FROM ordens_servico");
        jdbcTemplate.execute("DELETE FROM orcamentos");
        jdbcTemplate.execute("DELETE FROM agendamentos");
        jdbcTemplate.execute("DELETE FROM veiculos");
        jdbcTemplate.execute("DELETE FROM produtos");
        jdbcTemplate.execute("DELETE FROM clientes");
        jdbcTemplate.execute("DELETE FROM funcionarios");
        jdbcTemplate.execute("DELETE FROM usuarios");
        jdbcTemplate.execute("SET REFERENTIAL_INTEGRITY TRUE");

        criarUsuarioGerente();
        criarUsuarioCliente();
        criarUsuarioMecanico();
        criarProdutos();

        tokenGerente = realizarLogin("gerente_teste", "Gerente@123");
        tokenCliente = realizarLogin("cliente_teste", "Cliente@123");
        tokenMecanico = realizarLogin("mecanico_teste", "Mecanico@123");
    }

    @Test
    @DisplayName("Fluxo completo: Novo cliente se registra e gerente consulta seus dados")
    void fluxoCompletoCadastroCliente() throws Exception {
        String novoClienteJson = """
            {
                "username": "cliente2",
                "password": "Cliente@123",
                "nome": "Carlos Silva",
                "email": "carlos@email.com",
                "telefone": "(11) 98765-4321",
                "cpf": "987.654.321-00",
                "endereco": "Rua B, 456",
                "dataNascimento": "10/08/1985"
            }
        """;

        mockMvc.perform(post("/api/auth/register")
                .contentType(MediaType.APPLICATION_JSON)
                .content(novoClienteJson))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.token").exists())
                .andExpect(jsonPath("$.username").value("cliente2"));

        mockMvc.perform(get("/api/clientes")
                .header("Authorization", "Bearer " + tokenGerente))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$", hasSize(2)));

        mockMvc.perform(get("/api/clientes?q=Silva")
                .header("Authorization", "Bearer " + tokenGerente))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[0].nome").value("Carlos Silva"));

        MvcResult listagemResult = mockMvc.perform(get("/api/clientes?q=Silva")
                .header("Authorization", "Bearer " + tokenGerente))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[0].id").exists())
                .andReturn();
        
        JsonNode clientes = objectMapper.readTree(listagemResult.getResponse().getContentAsString());
        Long cliente2Id = clientes.get(0).get("id").asLong();
        
        mockMvc.perform(delete("/api/clientes/" + cliente2Id)
                .header("Authorization", "Bearer " + tokenGerente))
                .andExpect(status().isNoContent());
    }

    @Test
    @DisplayName("Fluxo completo: Cliente cadastra veículo e agenda serviço")
    void fluxoCompletoAgendamentoServico() throws Exception {
        String veiculoJson = """
            {
                "placa": "ABC-1234",
                "marca": "Toyota",
                "modelo": "Corolla",
                "ano": 2020,
                "anoModelo": 2021,
                "cor": "Prata"
            }
        """;

        MvcResult veiculoResult = mockMvc.perform(post("/api/veiculos")
                .header("Authorization", "Bearer " + tokenCliente)
                .contentType(MediaType.APPLICATION_JSON)
                .content(veiculoJson))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.placa").value("ABC-1234"))
                .andExpect(jsonPath("$.id").exists())
                .andReturn();

        Long veiculoId = objectMapper.readTree(veiculoResult.getResponse().getContentAsString())
                .get("id").asLong();

        mockMvc.perform(get("/api/veiculos/meus")
                .header("Authorization", "Bearer " + tokenCliente))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$", hasSize(greaterThanOrEqualTo(1))))
                .andExpect(jsonPath("$[?(@.placa=='ABC-1234')]").exists());

        String dataAgendamento = LocalDateTime.now().plusDays(3).toString();
        String agendamentoJson = String.format("""
            {
                "veiculoId": %d,
                "dataAgendada": "%s",
                "tipoServico": "Revisão completa"
            }
        """, veiculoId, dataAgendamento);

        MvcResult agendamentoResult = mockMvc.perform(post("/api/agendamentos")
                .header("Authorization", "Bearer " + tokenCliente)
                .contentType(MediaType.APPLICATION_JSON)
                .content(agendamentoJson))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.tipoServico").value("Revisão completa"))
                .andExpect(jsonPath("$.status").value("AGENDADO"))
                .andExpect(jsonPath("$.id").exists())
                .andReturn();

        Long agendamentoId = objectMapper.readTree(agendamentoResult.getResponse().getContentAsString())
                .get("id").asLong();

        mockMvc.perform(get("/api/agendamentos/minhas")
                .header("Authorization", "Bearer " + tokenCliente))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$", hasSize(greaterThanOrEqualTo(1))));

        mockMvc.perform(get("/api/agendamentos")
                .header("Authorization", "Bearer " + tokenGerente))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.content").isArray());

        mockMvc.perform(get("/api/agendamentos/" + agendamentoId)
                .header("Authorization", "Bearer " + tokenCliente))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.id").value(agendamentoId));
    }

    @Test
    @DisplayName("Fluxo completo: Gerente cria ordem de serviço e gerencia status")
    void fluxoCompletoOrdemServico() throws Exception {
        Veiculo veiculo = criarVeiculoParaCliente();

        String ordemJson = String.format("""
            {
                "veiculoId": %d,
                "observacoes": "Troca de óleo e filtros"
            }
        """, veiculo.getId());

        MvcResult ordemResult = mockMvc.perform(post("/api/ordens")
                .param("clienteId", String.valueOf(clienteId))
                .param("veiculoId", String.valueOf(veiculo.getId()))
                .header("Authorization", "Bearer " + tokenGerente)
                .contentType(MediaType.APPLICATION_JSON)
                .content(ordemJson))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.status").value("CRIADA"))
                .andExpect(jsonPath("$.numeroOrdem").exists())
                .andExpect(jsonPath("$.id").exists())
                .andReturn();

        Long ordemId = objectMapper.readTree(ordemResult.getResponse().getContentAsString())
                .get("id").asLong();
        Long orcamentoId = objectMapper.readTree(ordemResult.getResponse().getContentAsString())
                .get("orcamentoId").asLong();

        mockMvc.perform(get("/api/ordens")
                .header("Authorization", "Bearer " + tokenGerente))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$", hasSize(greaterThanOrEqualTo(1))));

        mockMvc.perform(post("/api/ordens/" + ordemId + "/submeter")
                .header("Authorization", "Bearer " + tokenGerente))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.status").value("EM_ANALISE"));

        mockMvc.perform(post("/api/orcamentos/" + orcamentoId + "/submit")
                .header("Authorization", "Bearer " + tokenGerente))
                .andExpect(status().isOk());

        mockMvc.perform(post("/api/ordens/" + ordemId + "/aprovar")
                .header("Authorization", "Bearer " + tokenGerente))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.status").value("EM_ANDAMENTO"));

        mockMvc.perform(get("/api/ordens/" + ordemId)
                .header("Authorization", "Bearer " + tokenGerente))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.status").value("EM_ANDAMENTO"));

        mockMvc.perform(post("/api/ordens/" + ordemId + "/finalizando")
                .header("Authorization", "Bearer " + tokenGerente))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.status").value("EM_FINALIZACAO"));

        mockMvc.perform(post("/api/ordens/" + ordemId + "/concluir")
                .header("Authorization", "Bearer " + tokenGerente))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.status").value("FINALIZADA"));
    }

    @Test
    @DisplayName("Fluxo completo: Gerente gerencia estoque de produtos")
    void fluxoCompletoGestaoProdutos() throws Exception {
        String produtoJson = """
            {
                "codigo": "PROD-001",
                "nome": "Óleo Motor 5W30",
                "descricao": "Óleo sintético para motor",
                "precoAtual": 45.90,
                "estoqueAtual": 50
            }
        """;

        MvcResult produtoResult = mockMvc.perform(post("/api/produtos")
                .header("Authorization", "Bearer " + tokenGerente)
                .contentType(MediaType.APPLICATION_JSON)
                .content(produtoJson))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.codigo").value("PROD-001"))
                .andExpect(jsonPath("$.nome").value("Óleo Motor 5W30"))
                .andExpect(jsonPath("$.id").exists())
                .andReturn();

        Long produtoId = objectMapper.readTree(produtoResult.getResponse().getContentAsString())
                .get("id").asLong();

        mockMvc.perform(get("/api/produtos")
                .param("page", "0")
                .param("size", "10")
                .header("Authorization", "Bearer " + tokenGerente))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.content").isArray())
                .andExpect(jsonPath("$.content[?(@.codigo=='PROD-001')]").exists());

        mockMvc.perform(get("/api/produtos/" + produtoId)
                .header("Authorization", "Bearer " + tokenGerente))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.estoqueAtual").value(50));

        String atualizacaoJson = """
            {
                "codigo": "PROD-001",
                "nome": "Óleo Motor 5W30 Premium",
                "descricao": "Óleo sintético premium para motor",
                "precoAtual": 49.90,
                "estoqueAtual": 50
            }
        """;

        mockMvc.perform(put("/api/produtos/" + produtoId)
                .header("Authorization", "Bearer " + tokenGerente)
                .contentType(MediaType.APPLICATION_JSON)
                .content(atualizacaoJson))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.nome").value("Óleo Motor 5W30 Premium"))
                .andExpect(jsonPath("$.precoAtual").value(49.90));

        String reabastecimentoJson = """
            {
                "quantidade": 30
            }
        """;

        mockMvc.perform(patch("/api/produtos/" + produtoId + "/reabastecer")
                .header("Authorization", "Bearer " + tokenGerente)
                .contentType(MediaType.APPLICATION_JSON)
                .content(reabastecimentoJson))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.estoqueAtual").value(80));

        mockMvc.perform(delete("/api/produtos/" + produtoId)
                .header("Authorization", "Bearer " + tokenGerente))
                .andExpect(status().isNoContent());

        mockMvc.perform(get("/api/produtos")
                .param("page", "0")
                .param("size", "10")
                .header("Authorization", "Bearer " + tokenGerente))
                .andExpect(status().isOk());
    }

    @Test
    @DisplayName("Fluxo completo: Gerente gerencia equipe de funcionários")
    void fluxoCompletoGestaoFuncionarios() throws Exception {
        mockMvc.perform(get("/api/funcionarios")
                .header("Authorization", "Bearer " + tokenGerente))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$").isArray());

        String funcionarioJson = """
            {
                "username": "mecanico2",
                "password": "Mecanico@123",
                "nome": "Pedro Mecânico",
                "email": "pedro@mastercar.com",
                "telefone": "(11) 95555-5555",
                "salario": 3800.00,
                "role": "MECANICO"
            }
        """;

        MvcResult funcResult = mockMvc.perform(post("/api/funcionarios")
                .header("Authorization", "Bearer " + tokenGerente)
                .contentType(MediaType.APPLICATION_JSON)
                .content(funcionarioJson))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.nome").value("Pedro Mecânico"))
                .andExpect(jsonPath("$.role").value("MECANICO"))
                .andExpect(jsonPath("$.id").exists())
                .andReturn();

        Long funcionarioId = objectMapper.readTree(funcResult.getResponse().getContentAsString())
                .get("id").asLong();

        String atualizacaoFunc = """
            {
                "username": "mecanico2",
                "nome": "Pedro Mecânico Sênior",
                "email": "pedro@mastercar.com",
                "telefone": "(11) 95555-5555",
                "role": "MECANICO",
                "salario": 4200.00
            }
        """;

        mockMvc.perform(put("/api/funcionarios/" + funcionarioId)
                .header("Authorization", "Bearer " + tokenGerente)
                .contentType(MediaType.APPLICATION_JSON)
                .content(atualizacaoFunc))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.nome").value("Pedro Mecânico Sênior"))
                .andExpect(jsonPath("$.salario").value(4200.00));

        mockMvc.perform(get("/api/funcionarios")
                .header("Authorization", "Bearer " + tokenGerente))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$").isArray())
                .andExpect(jsonPath("$[?(@.nome=='Pedro Mecânico Sênior')]").exists());

        mockMvc.perform(delete("/api/funcionarios/" + funcionarioId)
                .header("Authorization", "Bearer " + tokenGerente))
                .andExpect(status().isNoContent());
    }

    @Test
    @DisplayName("Teste de autorização: Cliente não pode acessar recursos administrativos")
    void testeAutorizacaoClienteNegado() throws Exception {
        mockMvc.perform(get("/api/funcionarios")
                .header("Authorization", "Bearer " + tokenCliente))
                .andExpect(status().isForbidden());

        String funcionarioJson = """
            {
                "username": "teste",
                "password": "Test@123",
                "nome": "Teste",
                "email": "teste@test.com",
                "telefone": "(11) 99999-9999",
                "salario": 3000.00,
                "role": "MECANICO"
            }
        """;

        mockMvc.perform(post("/api/funcionarios")
                .header("Authorization", "Bearer " + tokenCliente)
                .contentType(MediaType.APPLICATION_JSON)
                .content(funcionarioJson))
                .andExpect(status().isForbidden());

        mockMvc.perform(get("/api/produtos")
                .header("Authorization", "Bearer " + tokenCliente))
                .andExpect(status().isForbidden());
    }

    @Test
    @DisplayName("Teste de autorização: Mecânico tem acesso limitado")
    void testeAutorizacaoMecanicoLimitado() throws Exception {
        String funcionarioJson = """
            {
                "username": "teste",
                "password": "Test@123",
                "nome": "Teste",
                "email": "teste@test.com",
                "telefone": "(11) 99999-9999",
                "salario": 3000.00,
                "role": "MECANICO"
            }
        """;

        mockMvc.perform(post("/api/funcionarios")
                .header("Authorization", "Bearer " + tokenMecanico)
                .contentType(MediaType.APPLICATION_JSON)
                .content(funcionarioJson))
                .andExpect(status().isForbidden());

        mockMvc.perform(get("/api/ordens")
                .header("Authorization", "Bearer " + tokenMecanico))
                .andExpect(status().isForbidden());
    }

    @Test
    @DisplayName("Teste de autenticação: Registro e login de novo usuário")
    void testeAutenticacaoRegistroLogin() throws Exception {
        String registroJson = """
            {
                "username": "novocliente",
                "password": "NovoCliente@123",
                "email": "novo@email.com",
                "telefone": "(11) 94444-4444",
                "nome": "Novo Cliente",
                "cpf": "111.222.333-44",
                "endereco": "Rua Nova, 100",
                "dataNascimento": "15/03/1995"
            }
        """;

        mockMvc.perform(post("/api/auth/register")
                .contentType(MediaType.APPLICATION_JSON)
                .content(registroJson))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.token").exists())
                .andExpect(jsonPath("$.username").value("novocliente"));

        String loginJson = """
            {
                "username": "novocliente",
                "password": "NovoCliente@123"
            }
        """;

        mockMvc.perform(post("/api/auth/login")
                .contentType(MediaType.APPLICATION_JSON)
                .content(loginJson))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.token").exists())
                .andExpect(jsonPath("$.username").value("novocliente"))
                .andExpect(jsonPath("$.role").value("CLIENTE"));

        String loginErradoJson = """
            {
                "username": "novocliente",
                "password": "SenhaErrada@123"
            }
        """;

        mockMvc.perform(post("/api/auth/login")
                .contentType(MediaType.APPLICATION_JSON)
                .content(loginErradoJson))
                .andExpect(status().isUnauthorized());
    }

    private void criarUsuarioGerente() {
        Usuario usuario = new Usuario();
        usuario.setUsername("gerente_teste");
        usuario.setPassword(passwordEncoder.encode("Gerente@123"));
        usuario.setRole(Role.GERENTE);
        usuario.setAtivo(true);
        usuarioRepository.save(usuario);

        Funcionario funcionario = new Funcionario();
        funcionario.setNome("Pedro Gerente Teste");
        funcionario.setEmail("gerente.teste@mastercar.com");
        funcionario.setTelefone("(11) 98888-9999");
        funcionario.setSalario(8000.00);
        funcionario.setDataAdmissao(LocalDate.now().minusYears(2).atStartOfDay());
        funcionario.setUsuario(usuario);
        funcionarioRepository.save(funcionario);
    }

    private void criarUsuarioCliente() {
        Usuario usuario = new Usuario();
        usuario.setUsername("cliente_teste");
        usuario.setPassword(passwordEncoder.encode("Cliente@123"));
        usuario.setRole(Role.CLIENTE);
        usuario.setAtivo(true);
        usuarioRepository.save(usuario);

        Cliente cliente = new Cliente();
        cliente.setNome("Ana Cliente Teste");
        cliente.setEmail("cliente.teste@email.com");
        cliente.setTelefone("(11) 97777-8888");
        cliente.setCpf("123.456.789-00");
        cliente.setEndereco("Rua do Cliente, 123");
        cliente.setDataNascimento("15/05/1990");
        cliente.setUsuario(usuario);
        clienteRepository.save(cliente);

        clienteId = cliente.getId();
    }

    private void criarUsuarioMecanico() {
        Usuario usuario = new Usuario();
        usuario.setUsername("mecanico_teste");
        usuario.setPassword(passwordEncoder.encode("Mecanico@123"));
        usuario.setRole(Role.MECANICO);
        usuario.setAtivo(true);
        usuarioRepository.save(usuario);

        Funcionario funcionario = new Funcionario();
        funcionario.setNome("Roberto Mecânico Teste");
        funcionario.setEmail("mecanico.teste@mastercar.com");
        funcionario.setTelefone("(11) 96666-7777");
        funcionario.setSalario(3500.00);
        funcionario.setDataAdmissao(LocalDate.now().minusYears(1).atStartOfDay());
        funcionario.setUsuario(usuario);
        funcionarioRepository.save(funcionario);
    }

    private void criarProdutos() {
        Produto produto1 = new Produto();
        produto1.setCodigo("FILTRO-001");
        produto1.setNome("Filtro de Óleo");
        produto1.setDescricao("Filtro de óleo para motor");
        produto1.setPrecoAtual(new java.math.BigDecimal("25.00"));
        produto1.setEstoqueAtual(100);
        produto1.setAtivo(true);
        produtoRepository.save(produto1);

        Produto produto2 = new Produto();
        produto2.setCodigo("OLEO-001");
        produto2.setNome("Óleo Motor");
        produto2.setDescricao("Óleo sintético 5W30");
        produto2.setPrecoAtual(new java.math.BigDecimal("45.00"));
        produto2.setEstoqueAtual(50);
        produto2.setAtivo(true);
        produtoRepository.save(produto2);
    }

    private Veiculo criarVeiculoParaCliente() {
        Cliente cliente = clienteRepository.findById(clienteId).orElseThrow();
        
        Veiculo veiculo = new Veiculo();
        veiculo.setPlaca("XYZ-9876");
        veiculo.setMarca("Honda");
        veiculo.setModelo("Civic");
        veiculo.setAno(2021);
        veiculo.setAnoModelo("2022");
        veiculo.setCor("Preto");
        veiculo.setCliente(cliente);
        veiculo.setAtivo(true);
        
        return veiculoRepository.save(veiculo);
    }

    private String realizarLogin(String username, String password) throws Exception {
        String loginJson = String.format("""
            {
                "username": "%s",
                "password": "%s"
            }
        """, username, password);

        MvcResult result = mockMvc.perform(post("/api/auth/login")
                .contentType(MediaType.APPLICATION_JSON)
                .content(loginJson))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.token").exists())
                .andReturn();

        String responseBody = result.getResponse().getContentAsString();
        JsonNode jsonNode = objectMapper.readTree(responseBody);
        return jsonNode.get("token").asText();
    }
}
