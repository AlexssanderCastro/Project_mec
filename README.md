# Sistema de Gerenciamento MasterCar - Autenticação

Sistema completo de autenticação para gerenciamento de mecânica com Spring Boot e React.

## 🚀 Tecnologias

### Backend
- Spring Boot 3.5.8
- Spring Security
- JWT (JSON Web Tokens)
- H2 Database (em memória)
- Lombok
- JPA/Hibernate

### Frontend
- React 19
- TypeScript
- React Router DOM
- Bootstrap 5
- Axios
- Context API

## 📋 Funcionalidades Implementadas

### ✅ Autenticação
- Login com JWT
- Registro de clientes (público)
- Logout
- Proteção de rotas
- Controle de acesso baseado em roles (RBAC)

### ✅ Perfis de Usuário
- **CLIENTE**: Pode se cadastrar publicamente e acessar serviços básicos
- **MECANICO**: Gerencia serviços (funcionalidade futura)
- **GERENTE**: Acesso completo, incluindo cadastro de funcionários

### ✅ Gerenciamento de Funcionários (apenas GERENTE)
- Cadastrar mecânicos
- Cadastrar gerentes
- Listar funcionários
- Validação de dados

## 🔧 Como Executar

### Backend

1. Navegue até a pasta do backend:
```bash
cd mec-backend
```

2. Execute o projeto:
```bash
mvn spring-boot:run
```

O backend estará disponível em: `http://localhost:8080`

### Frontend

1. Navegue até a pasta do frontend:
```bash
cd mec-frontend
```

2. Execute o projeto:
```bash
npm run dev
```

O frontend estará disponível em: `http://localhost:5173`

## 👥 Usuários de Teste

O sistema já vem com usuários de teste pré-cadastrados:

| Usuário | Senha | Perfil |
|---------|-------|--------|
| gerente | gerente123 | GERENTE |
| mecanico | mecanico123 | MECANICO |
| cliente | cliente123 | CLIENTE |

## 🔐 Segurança

- Senhas criptografadas com BCrypt
- Autenticação via JWT
- Tokens com validade de 24 horas
- CORS configurado para desenvolvimento
- Validação de dados no backend e frontend
- Proteção de rotas com `@PreAuthorize`

## 📊 Banco de Dados H2

Acesse o console H2 em: `http://localhost:8080/h2-console`

**Configurações:**
- JDBC URL: `jdbc:h2:mem:mecdb`
- Username: `sa`
- Password: (deixe em branco)

## 🗂️ Estrutura do Projeto

### Backend
```
mec-backend/
├── config/
│   ├── SecurityConfig.java (Configuração Spring Security)
│   └── DataInitializer.java (Usuários de teste)
├── controller/
│   ├── AuthController.java (Login/Registro)
│   └── FuncionarioController.java (CRUD funcionários)
├── dto/
│   ├── LoginRequest.java
│   ├── RegisterRequest.java
│   └── AuthResponse.java
├── model/
│   ├── Usuario.java
│   └── Role.java
├── repository/
│   └── UsuarioRepository.java
├── security/
│   ├── JwtTokenProvider.java
│   ├── JwtAuthenticationFilter.java
│   ├── UserDetailsImpl.java
│   └── UserDetailsServiceImpl.java
└── service/
    ├── AuthService.java
    └── FuncionarioService.java
```

### Frontend
```
mec-frontend/
├── components/
│   └── ProtectedRoute/
├── contexts/
│   └── AuthContext.tsx
├── pages/
│   ├── Login/
│   ├── Register/
│   └── Dashboard/
│       ├── Dashboard.tsx
│       └── CadastroFuncionario.tsx
└── services/
    ├── api.ts
    ├── authService.ts
    └── funcionarioService.ts
```

## 🛣️ Rotas da API

### Públicas
- `POST /api/auth/login` - Login
- `POST /api/auth/register` - Registro de cliente

### Protegidas (GERENTE apenas)
- `POST /api/funcionarios` - Cadastrar funcionário
- `GET /api/funcionarios` - Listar funcionários

## 🎨 Páginas do Frontend

- `/login` - Página de login
- `/register` - Registro de clientes
- `/dashboard` - Dashboard principal (protegida)
- `/funcionarios` - Gerenciamento de funcionários (apenas GERENTE)
- `/unauthorized` - Página de acesso negado

## 📝 Validações

### Backend
- Username: 3-50 caracteres
- Password: mínimo 6 caracteres
- Email: formato válido
- Role: apenas MECANICO ou GERENTE para funcionários

### Frontend
- Confirmação de senha
- Validação de email
- Feedback visual de erros
- Loading states

## 🚧 Próximas Funcionalidades

- [ ] Gerenciamento de clientes
- [ ] Cadastro de veículos
- [ ] Agendamento de serviços
- [ ] Gestão de ordens de serviço
- [ ] Histórico de serviços
- [ ] Relatórios
- [ ] Dashboard com métricas

## 📄 Licença

Este projeto foi desenvolvido para fins educacionais.
