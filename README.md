<h1 align="center" style="border-bottom: none;">
  🚗 Sistema de Gerenciamento MasterCar | MasterCar Management System 🛠️
</h1>

<p align="center">
  <img src="https://img.shields.io/badge/Spring_Boot-F2F4F9?style=for-the-badge&logo=spring-boot" alt="Spring Boot" />
  <img src="https://img.shields.io/badge/React-20232A?style=for-the-badge&logo=react&logoColor=61DAFB" alt="React" />
  <img src="https://img.shields.io/badge/TypeScript-007ACC?style=for-the-badge&logo=typescript&logoColor=white" alt="TypeScript" />
  <img src="https://img.shields.io/badge/Java-ED8B00?style=for-the-badge&logo=java&logoColor=white" alt="Java" />
</p>

<p align="center">
  <b><a href="#-português">🇧🇷 Português</a> | <a href="#-english">🇺🇸 English</a></b>
</p>

---

## 🇧🇷 Português

### 💡 A Ideia
O **MasterCar** é um sistema completo e moderno para gerenciamento de oficinas mecânicas. A ideia principal é digitalizar o controle de agendamentos, orçamentos, ordens de serviço (OS) e gestão de estoque (produtos/peças), integrando tudo em uma plataforma com painéis dedicados para clientes, mecânicos e gerentes.

### 🚀 Tecnologias

#### 🔙 Backend (API REST)
*   **Java & Spring Boot 3.5+**
*   **Spring Security & JWT** (Autenticação e Proteção de Rotas com RBAC)
*   **JPA / Hibernate** (Mapeamento Objeto-Relacional)
*   **H2 Database** (Banco de dados em memória para testes)
*   **Lombok** (Produtividade no código Java)

#### 🎨 Frontend (SPA)
*   **React 19 & TypeScript**
*   **Vite** (Ambiente de build e desenvolvimento rápido)
*   **React Router DOM** (Navegação estruturada)
*   **Context API** (Gerenciamento do estado global de Autenticação)
*   **Axios** (Consumo da API REST)
*   **Bootstrap 5** (Layout e UI) & **CSS Modules** (Estilos isolados)

### 📋 Funcionalidades

*   **🔐 Autenticação, Autorização e Segurança:** Login padronizado com JWT, senhas com BCrypt hash, controle de acesso baseado em Roles (Perfis) e rotas web seguras (`@PreAuthorize` no Spring, proteção de rotas no React).
*   **👥 Gestão de Perfis de Usuário (`Role`):**
    *   **Cliente (`CLIENTE`):** Acessa painel próprio. Pode cadastrar seus veículos privativos, agendar e solicitar serviços, e acompanhar histórico de manutenções.
    *   **Mecânico (`MECANICO`):** Portal dedicado. Pode visualizar ordens de serviço designadas, evoluir/aprovar status de serviços e visualizar escala de agendamentos.
    *   **Gerente (`GERENTE`):** Painel administrativo total. Cadastra novos funcionários, avalia o painel geral de relatórios e manipula a oficina inteira.
*   **🚗 Gestão de Veículos:** Cadastro e painel de informações sobre a frota dos clientes.
*   **⚙️ Ordens de Serviço (OS) & Orçamentos:** Emissão de orçamentos, aprovação, adição de peças requeridas, delegação mecânica e fechamento da conta.
*   **🛒 Controle de Estoque (Produtos):** Cadastro inteligente das peças de reposição consumidas nos serviços, afetando métricas e valores dos orçamentos.
*   **📅 Agendamentos:** Módulo que mapeia as datas para entrada do carro.

### 🔧 Como Executar Localmente

Para rodar o projeto na sua máquina, você precisará de dois terminais abertos, um para o backend e outro para o frontend.

#### 1. Backend (Spring Boot)
Navegue até a pasta do backend:
```bash
cd mec-backend
```
Execute o servidor utilizando o Maven Wrapper (já incluso):
```bash
./mvnw spring-boot:run
```
> O backend estará rodando e escutando na porta **8080** (`http://localhost:8080`).

#### 2. Frontend (React + Vite)
Em outro terminal, navegue até a pasta do frontend:
```bash
cd mec-frontend
```
Instale todas as dependências do projeto:
```bash
npm install
```
Inicie o servidor de desenvolvimento:
```bash
npm run dev
```
> O frontend abrirá no seu navegador, geralmente no endereço **5173** (`http://localhost:5173`).

### 👥 Usuários de Teste Iniciais
| Usuário | Senha | Perfil |
|---------|-------|--------|
| gerente | gerente123 | GERENTE |
| mecanico | mecanico123 | MECANICO |
| cliente | cliente123 | CLIENTE |

---

## 🇺🇸 English

### 💡 The Concept
**MasterCar** is a comprehensive and structured management system tailored for auto repair shops (mechanics facilities). The core objective is to move away from paper by digitizing appointment management, price quoting, work/service orders (WO), and inventory management (spare parts). It integrates backend constraints with a responsive frontend built for parallel dashboard interfaces meant for mechanics, clients, and managers.

### 🚀 Stack / Technologies

#### 🔙 Backend (REST API)
*   **Java & Spring Boot 3.5+**
*   **Spring Security & JWT** (Robust Authentication & Role-based Authorization guards)
*   **JPA / Hibernate** (Object-Relational Database abstraction)
*   **H2 Database** (An in-memory database configuration optimized for dev workflows)
*   **Lombok** (Java boilerplate reducer)

#### 🎨 Frontend (SPA View)
*   **React 19 & TypeScript**
*   **Vite** (High-speed build tool and test server)
*   **React Router DOM** (Single Page App routing schema)
*   **Context API** (Standard Authentication session memory store)
*   **Axios** (HTTP standard endpoints consumption)
*   **Bootstrap 5** (Layout engine) & **CSS Modules** (Scoped design)

### 📋 Main Features

*   **🔐 Authentication & Secure Architecture:** JWT encrypted login handshakes, Password hashing with BCrypt, strict role validations (Client, Mechanic, Manager), and tiered protected pipelines (`@PreAuthorize` via Spring and frontend hooks).
*   **👥 Role-based Access Design:**
    *   **Client (`CLIENTE`):** Private dashboard user. Permitted to store vehicle records, demand quotes/estimates, schedule drop-offs, and track maintenance footprints.
    *   **Mechanic (`MECANICO`):** Dedicated portal to analyze assigned WOs, dictate stages of repairs via pipeline updates, and list day-to-day appointments.
    *   **Manager (`GERENTE`):** God-mode privileges. Can onboard new shop personnel, oversee comprehensive workflow statuses, and leverage shop analytics.
*   **🚗 Vehicles Management:** Safe vault mapping vehicles to clients seamlessly.
*   **⚙️ Service/Work Orders (OS) & Quotations:** Establishing digital invoices from budgeting to mechanic delegation, down to adding component products and closing the fiscal tab.
*   **🛒 Inventory Registration:** Listing crucial replacement auto-parts injected into WO billing loops.
*   **📅 Appointments Core:** Systemizing schedules estimating exact date mechanics should start operations.

### 🔧 How to Run Environment Local

To run the project on your machine, you'll need two separate terminals open: one for the backend and one for the frontend.

#### 1. Backend (Spring Boot)
Navigate to the backend folder:
```bash
cd mec-backend
```
Run the application via the included Maven Wrapper:
```bash
./mvnw spring-boot:run
```
> The API server will boot up and listen on port **8080** (`http://localhost:8080`).

#### 2. Frontend (React + Vite)
In another terminal, navigate to the frontend folder:
```bash
cd mec-frontend
```
Install all node dependencies:
```bash
npm install
```
Start the fast development server:
```bash
npm run dev
```
> The frontend application will be served, usually on port **5173** (`http://localhost:5173`).

### 👥 Default Preset Mock Users
| Root Username | Test Password | Standard Role |
|---------|-------|--------|
| gerente | gerente123 | MANAGER |
| mecanico | mecanico123 | MECHANIC |
| cliente | cliente123 | CLIENT |
