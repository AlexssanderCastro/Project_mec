package com.mec.mec_backend.security;

import java.time.LocalDate;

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
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.delete;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.mec.mec_backend.dto.LoginRequest;
import com.mec.mec_backend.model.Cliente;
import com.mec.mec_backend.model.Funcionario;
import com.mec.mec_backend.model.Role;
import com.mec.mec_backend.model.Usuario;
import com.mec.mec_backend.repository.ClienteRepository;
import com.mec.mec_backend.repository.FuncionarioRepository;
import com.mec.mec_backend.repository.UsuarioRepository;

@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("test")
class SecurityIntegrationTest {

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
    private PasswordEncoder passwordEncoder;

    @Autowired
    private JdbcTemplate jdbcTemplate;

    @BeforeEach
    void setUp() {
        jdbcTemplate.execute("SET REFERENTIAL_INTEGRITY FALSE");
        jdbcTemplate.execute("DELETE FROM clientes");
        jdbcTemplate.execute("DELETE FROM funcionarios");
        jdbcTemplate.execute("DELETE FROM usuarios");
        jdbcTemplate.execute("SET REFERENTIAL_INTEGRITY TRUE");
        
        Usuario usuarioGerente = new Usuario();
        usuarioGerente.setUsername("gerente");
        usuarioGerente.setPassword(passwordEncoder.encode("gerente123"));
        usuarioGerente.setRole(Role.GERENTE);
        usuarioGerente.setAtivo(true);
        usuarioRepository.save(usuarioGerente);

        Funcionario gerente = new Funcionario();
        gerente.setNome("João Gerente");
        gerente.setEmail("gerente@mastercar.com");
        gerente.setTelefone("(11) 98888-8888");
        gerente.setSalario(8000.00);
        gerente.setDataAdmissao(LocalDate.now().minusYears(2).atStartOfDay());
        gerente.setUsuario(usuarioGerente);
        funcionarioRepository.save(gerente);

        Usuario usuarioCliente = new Usuario();
        usuarioCliente.setUsername("cliente1");
        usuarioCliente.setPassword(passwordEncoder.encode("cliente123"));
        usuarioCliente.setRole(Role.CLIENTE);
        usuarioCliente.setAtivo(true);
        usuarioRepository.save(usuarioCliente);

        Cliente cliente = new Cliente();
        cliente.setNome("Maria Cliente");
        cliente.setEmail("cliente1@email.com");
        cliente.setTelefone("(11) 97777-7777");
        cliente.setCpf("123.456.789-00");
        cliente.setEndereco("Rua do Cliente, 123");
        cliente.setDataNascimento("15/05/1990");
        cliente.setUsuario(usuarioCliente);
        clienteRepository.save(cliente);

        Usuario usuarioMecanico = new Usuario();
        usuarioMecanico.setUsername("mecanico1");
        usuarioMecanico.setPassword(passwordEncoder.encode("mecanico123"));
        usuarioMecanico.setRole(Role.MECANICO);
        usuarioMecanico.setAtivo(true);
        usuarioRepository.save(usuarioMecanico);

        Funcionario mecanico = new Funcionario();
        mecanico.setNome("Carlos Mecânico");
        mecanico.setEmail("mecanico1@mastercar.com");
        mecanico.setTelefone("(11) 96666-6666");
        mecanico.setSalario(3500.00);
        mecanico.setDataAdmissao(LocalDate.now().minusYears(1).atStartOfDay());
        mecanico.setUsuario(usuarioMecanico);
        funcionarioRepository.save(mecanico);
    }

    @Test
    @DisplayName("Endpoints públicos (/api/auth/**) devem ser acessíveis sem autenticação")
    void endpointsPublicosDevemSerAcessiveisSemAutenticacao() throws Exception {
        LoginRequest loginRequest = new LoginRequest();
        loginRequest.setUsername("gerente");
        loginRequest.setPassword("gerente123");

        mockMvc.perform(post("/api/auth/login")
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(loginRequest)))
                .andExpect(status().isOk());
    }

    @Test
    @DisplayName("Requisição sem token JWT deve retornar 403 Forbidden")
    void requisicaoSemTokenDeveRetornar403() throws Exception {
        mockMvc.perform(get("/api/clientes"))
                .andExpect(status().isForbidden());
    }

    @Test
    @DisplayName("Requisição com token inválido deve retornar 403 Forbidden")
    void requisicaoComTokenInvalidoDeveRetornar403() throws Exception {
        mockMvc.perform(get("/api/clientes")
                .header("Authorization", "Bearer token-invalido-123"))
                .andExpect(status().isForbidden());
    }

    @Test
    @DisplayName("Login com credenciais válidas deve retornar token JWT")
    void loginComCredenciaisValidasDeveRetornarToken() throws Exception {
        LoginRequest loginRequest = new LoginRequest();
        loginRequest.setUsername("gerente");
        loginRequest.setPassword("gerente123");

        mockMvc.perform(post("/api/auth/login")
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(loginRequest)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.token").exists())
                .andExpect(jsonPath("$.username").value("gerente"))
                .andExpect(jsonPath("$.role").value("GERENTE"));
    }

    @Test
    @DisplayName("Login com credenciais inválidas deve retornar 401 Unauthorized")
    void loginComCredenciaisInvalidasDeveRetornar401() throws Exception {
        LoginRequest loginRequest = new LoginRequest();
        loginRequest.setUsername("gerente");
        loginRequest.setPassword("senha-errada");

        mockMvc.perform(post("/api/auth/login")
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(loginRequest)))
                .andExpect(status().isUnauthorized())
                .andExpect(jsonPath("$.message").value("Usuário ou senha incorretos"));
    }

    @Test
    @DisplayName("GERENTE deve ter acesso a GET /api/clientes")
    void gerenteDeveTerAcessoListarClientes() throws Exception {
        String token = realizarLogin("gerente", "gerente123");

        mockMvc.perform(get("/api/clientes")
                .header("Authorization", "Bearer " + token))
                .andExpect(status().isOk());
    }

    @Test
    @DisplayName("GERENTE deve ter acesso a POST /api/funcionarios")
    void gerenteDeveTerAcessoCadastrarFuncionarios() throws Exception {
        String token = realizarLogin("gerente", "gerente123");

        mockMvc.perform(post("/api/funcionarios")
                .header("Authorization", "Bearer " + token)
                .contentType(MediaType.APPLICATION_JSON)
                .content("{\"username\":\"test\",\"password\":\"Test@123\",\"nome\":\"Test\",\"email\":\"test@test.com\",\"telefone\":\"(11) 98765-4321\",\"role\":\"MECANICO\"}"))
                .andExpect(status().isOk());
    }

    @Test
    @DisplayName("GERENTE deve ter acesso a DELETE /api/funcionarios/{id}")
    void gerenteDeveTerAcessoDesativarFuncionarios() throws Exception {
        String token = realizarLogin("gerente", "gerente123");

        mockMvc.perform(delete("/api/funcionarios/999")
                .header("Authorization", "Bearer " + token))
                .andExpect(status().isBadRequest());
    }

    @Test
    @DisplayName("CLIENTE deve ter acesso a GET /api/agendamentos/minhas")
    void clienteDeveTerAcessoListarMeusAgendamentos() throws Exception {
        String token = realizarLogin("cliente1", "cliente123");

        mockMvc.perform(get("/api/agendamentos/minhas")
                .header("Authorization", "Bearer " + token))
                .andExpect(status().isOk());
    }

    @Test
    @DisplayName("CLIENTE NÃO deve ter acesso a GET /api/funcionarios")
    void clienteNaoDeveTerAcessoListarFuncionarios() throws Exception {
        String token = realizarLogin("cliente1", "cliente123");

        mockMvc.perform(get("/api/funcionarios")
                .header("Authorization", "Bearer " + token))
                .andExpect(status().isForbidden());
    }

    @Test
    @DisplayName("CLIENTE NÃO deve ter acesso a POST /api/funcionarios")
    void clienteNaoDeveTerAcessoCadastrarFuncionarios() throws Exception {
        String token = realizarLogin("cliente1", "cliente123");

        mockMvc.perform(post("/api/funcionarios")
                .header("Authorization", "Bearer " + token)
                .contentType(MediaType.APPLICATION_JSON)
                .content("{\"username\":\"test\",\"password\":\"Test@123\",\"nome\":\"Test\",\"email\":\"test@test.com\",\"role\":\"MECANICO\"}"))
                .andExpect(status().isForbidden());
    }

    @Test
    @DisplayName("CLIENTE NÃO deve ter acesso a DELETE /api/funcionarios/{id}")
    void clienteNaoDeveTerAcessoDesativarFuncionarios() throws Exception {
        String token = realizarLogin("cliente1", "cliente123");

        mockMvc.perform(delete("/api/funcionarios/1")
                .header("Authorization", "Bearer " + token))
                .andExpect(status().isForbidden());
    }

    @Test
    @DisplayName("CLIENTE NÃO deve ter acesso a DELETE /api/clientes/{id}")
    void clienteNaoDeveTerAcessoDesativarClientes() throws Exception {
        String token = realizarLogin("cliente1", "cliente123");

        mockMvc.perform(delete("/api/clientes/1")
                .header("Authorization", "Bearer " + token))
                .andExpect(status().isForbidden());
    }

    @Test
    @DisplayName("MECANICO NÃO deve ter acesso a GET /api/ordens (apenas GERENTE)")
    void mecanicoNaoDeveTerAcessoListarOrdens() throws Exception {
        String token = realizarLogin("mecanico1", "mecanico123");

        mockMvc.perform(get("/api/ordens")
                .header("Authorization", "Bearer " + token))
                .andExpect(status().isForbidden());
    }

    @Test
    @DisplayName("MECANICO NÃO deve ter acesso a POST /api/funcionarios")
    void mecanicoNaoDeveTerAcessoCadastrarFuncionarios() throws Exception {
        String token = realizarLogin("mecanico1", "mecanico123");

        mockMvc.perform(post("/api/funcionarios")
                .header("Authorization", "Bearer " + token)
                .contentType(MediaType.APPLICATION_JSON)
                .content("{\"username\":\"test\",\"password\":\"Test@123\",\"nome\":\"Test\",\"email\":\"test@test.com\",\"role\":\"MECANICO\"}"))
                .andExpect(status().isForbidden());
    }

    @Test
    @DisplayName("MECANICO NÃO deve ter acesso a DELETE /api/funcionarios/{id}")
    void mecanicoNaoDeveTerAcessoDesativarFuncionarios() throws Exception {
        String token = realizarLogin("mecanico1", "mecanico123");

        mockMvc.perform(delete("/api/funcionarios/1")
                .header("Authorization", "Bearer " + token))
                .andExpect(status().isForbidden());
    }

    @Test
    @DisplayName("Apenas GERENTE deve ter acesso a GET /api/produtos")
    void apenasGerenteDeveTerAcessoListarProdutos() throws Exception {
        String tokenGerente = realizarLogin("gerente", "gerente123");
        mockMvc.perform(get("/api/produtos")
                .header("Authorization", "Bearer " + tokenGerente))
                .andExpect(status().isOk());

        String tokenMecanico = realizarLogin("mecanico1", "mecanico123");
        mockMvc.perform(get("/api/produtos")
                .header("Authorization", "Bearer " + tokenMecanico))
                .andExpect(status().isForbidden());

        String tokenCliente = realizarLogin("cliente1", "cliente123");
        mockMvc.perform(get("/api/produtos")
                .header("Authorization", "Bearer " + tokenCliente))
                .andExpect(status().isForbidden());
    }

    private String realizarLogin(String username, String password) throws Exception {
        LoginRequest loginRequest = new LoginRequest();
        loginRequest.setUsername(username);
        loginRequest.setPassword(password);

        String response = mockMvc.perform(post("/api/auth/login")
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(loginRequest)))
                .andExpect(status().isOk())
                .andReturn()
                .getResponse()
                .getContentAsString();

        return objectMapper.readTree(response).get("token").asText();
    }
}
