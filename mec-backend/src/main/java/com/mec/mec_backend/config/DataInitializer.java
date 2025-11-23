package com.mec.mec_backend.config;

import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

import com.mec.mec_backend.model.Cliente;
import com.mec.mec_backend.model.Funcionario;
import com.mec.mec_backend.model.Role;
import com.mec.mec_backend.model.Usuario;
import com.mec.mec_backend.repository.ClienteRepository;
import com.mec.mec_backend.repository.FuncionarioRepository;
import com.mec.mec_backend.repository.UsuarioRepository;

import lombok.RequiredArgsConstructor;

@Component
@RequiredArgsConstructor
public class DataInitializer implements CommandLineRunner {
    
    private final UsuarioRepository usuarioRepository;
    private final ClienteRepository clienteRepository;
    private final FuncionarioRepository funcionarioRepository;
    private final PasswordEncoder passwordEncoder;

    @Override
    public void run(String... args) {
        if (usuarioRepository.count() == 0) {
            Usuario gerente = new Usuario();
            gerente.setUsername("gerente");
            gerente.setPassword(passwordEncoder.encode("gerente123"));
            gerente.setNome("João Gerente");
            gerente.setEmail("gerente@mastercar.com");
            gerente.setTelefone("(11) 98888-8888");
            gerente.setRole(Role.GERENTE);
            Usuario savedGerente = usuarioRepository.save(gerente);

            Funcionario funcGerente = new Funcionario();
            funcGerente.setUsuario(savedGerente);
            funcGerente.setEspecialidade("Gestão");
            funcionarioRepository.save(funcGerente);

            Usuario mecanico = new Usuario();
            mecanico.setUsername("mecanico");
            mecanico.setPassword(passwordEncoder.encode("mecanico123"));
            mecanico.setNome("Carlos Mecânico");
            mecanico.setEmail("mecanico@mastercar.com");
            mecanico.setTelefone("(11) 97777-7777");
            mecanico.setRole(Role.MECANICO);
            Usuario savedMecanico = usuarioRepository.save(mecanico);

            Funcionario funcMecanico = new Funcionario();
            funcMecanico.setUsuario(savedMecanico);
            funcMecanico.setEspecialidade("Mecânica Geral");
            funcionarioRepository.save(funcMecanico);

            Usuario cliente = new Usuario();
            cliente.setUsername("cliente");
            cliente.setPassword(passwordEncoder.encode("cliente123"));
            cliente.setNome("Maria Cliente");
            cliente.setEmail("maria@email.com");
            cliente.setTelefone("(11) 96666-6666");
            cliente.setRole(Role.CLIENTE);
            Usuario savedCliente = usuarioRepository.save(cliente);

            Cliente clienteReg = new Cliente();
            clienteReg.setUsuario(savedCliente);
            clienteRepository.save(clienteReg);

            System.out.println("===================================");
            System.out.println("Usuários de teste criados:");
            System.out.println("Gerente - user: gerente / senha: gerente123");
            System.out.println("Mecânico - user: mecanico / senha: mecanico123");
            System.out.println("Cliente - user: cliente / senha: cliente123");
            System.out.println("===================================");
        }
    }
}
