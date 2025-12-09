# 📋 Implementação Thymeleaf - Sistema MEC

## 🎯 O que foi implementado?

Foi criada uma implementação de páginas web usando **Thymeleaf** para visualização de dados de clientes no sistema MEC. Diferentemente da API REST que retorna JSON, essas páginas renderizam HTML diretamente no servidor.

## 📦 Arquivos Criados/Modificados

### 1. **Dependências** (`pom.xml`)
Adicionadas as dependências:
- `spring-boot-starter-thymeleaf` - Engine de templates
- `thymeleaf-extras-springsecurity6` - Integração com Spring Security

### 2. **Controller MVC** 
`ClienteViewController.java` - Controller que retorna views HTML ao invés de JSON

**Endpoints criados:**
- `GET /clientes` - Lista todos os clientes (com busca opcional)
- `GET /clientes/{id}` - Exibe detalhes de um cliente específico

### 3. **Templates Thymeleaf**
- `templates/clientes/lista.html` - Página de listagem de clientes
- `templates/clientes/detalhes.html` - Página de detalhes do cliente

### 4. **Configuração de Segurança**
Atualizado `SecurityConfig.java` para permitir acesso às rotas `/clientes/**`

### 5. **Service**
Adicionado método `buscarPorId()` no `ClienteService.java`

## 🚀 Como Usar

### 1. Compilar o projeto
```bash
cd mec-backend
mvn clean install
```

### 2. Executar o backend
```bash
mvn spring-boot:run
```

### 3. Acessar as páginas

**Lista de Clientes:**
```
http://localhost:8080/clientes
```

**Buscar Clientes:**
```
http://localhost:8080/clientes?q=joao
```

**Detalhes de um Cliente:**
```
http://localhost:8080/clientes/1
```

## 🔑 Diferenças: REST API vs Thymeleaf

### REST API (já existente)
```java
@RestController  // ← Retorna JSON
@RequestMapping("/api/clientes")
public class ClienteController {
    @GetMapping
    public ResponseEntity<List<ClienteResponse>> listarClientes() {
        // Retorna JSON
    }
}
```
**Acesso:** `http://localhost:8080/api/clientes`
**Retorno:** JSON (para consumo do React/frontend)

### Thymeleaf (novo)
```java
@Controller  // ← Retorna HTML
@RequestMapping("/clientes")
public class ClienteViewController {
    @GetMapping
    public String listarClientes(Model model) {
        // Retorna nome do template HTML
        return "clientes/lista";
    }
}
```
**Acesso:** `http://localhost:8080/clientes`
**Retorno:** Página HTML renderizada

## 🎨 Recursos das Páginas

### Lista de Clientes
- ✅ Tabela responsiva com todos os clientes
- 🔍 Busca por nome, CPF ou email
- 🎨 Design moderno com gradiente
- 📊 Badge de status (Ativo/Inativo)
- 🔗 Link para ver detalhes

### Detalhes do Cliente
- 👤 Informações pessoais completas
- 🚗 Lista de veículos cadastrados
- ← Botão de voltar para a lista
- 🎨 Cards organizados com ícones

## 🔐 Segurança

As rotas estão temporariamente abertas para teste:
```java
.requestMatchers("/clientes/**").permitAll()
```

**Para proteger com autenticação, altere para:**
```java
.requestMatchers("/clientes/**").authenticated()
```

**Ou por role específica:**
```java
.requestMatchers("/clientes/**").hasRole("GERENTE")
```

## 📝 Como Adaptar para Outras Telas

### 1. Criar novo Controller
```java
@Controller
@RequestMapping("/produtos")
public class ProdutoViewController {
    
    @GetMapping
    public String listar(Model model) {
        model.addAttribute("produtos", produtoService.listar());
        return "produtos/lista";
    }
}
```

### 2. Criar template HTML
`src/main/resources/templates/produtos/lista.html`
```html
<!DOCTYPE html>
<html xmlns:th="http://www.thymeleaf.org">
<head>
    <title>Produtos</title>
</head>
<body>
    <h1>Lista de Produtos</h1>
    <table>
        <tr th:each="produto : ${produtos}">
            <td th:text="${produto.nome}"></td>
            <td th:text="${produto.preco}"></td>
        </tr>
    </table>
</body>
</html>
```

### 3. Atualizar SecurityConfig
```java
.requestMatchers("/produtos/**").permitAll()
```

## 📚 Sintaxe Thymeleaf Útil

```html
<!-- Variáveis -->
<span th:text="${cliente.nome}">Nome</span>

<!-- Condicionais -->
<span th:if="${cliente.ativo}">Ativo</span>
<span th:unless="${cliente.ativo}">Inativo</span>

<!-- Loops -->
<tr th:each="cliente : ${clientes}">
    <td th:text="${cliente.nome}"></td>
</tr>

<!-- URLs -->
<a th:href="@{/clientes/{id}(id=${cliente.id})}">Ver</a>

<!-- Forms -->
<form th:action="@{/clientes}" method="post">
    <input type="text" name="nome" th:value="${cliente.nome}">
</form>

<!-- Spring Security -->
<div sec:authorize="hasRole('GERENTE')">Conteúdo restrito</div>
<span sec:authentication="name">Username</span>
```

## 🔄 Quando Usar Cada Abordagem?

### Use REST API (já implementado)
- ✅ Frontend React/Vue/Angular
- ✅ Mobile apps
- ✅ Integração com outros sistemas
- ✅ SPA (Single Page Application)

### Use Thymeleaf (novo)
- ✅ Páginas administrativas simples
- ✅ Relatórios HTML
- ✅ Emails HTML
- ✅ Prototipação rápida
- ✅ Sistema tradicional MVC

## 🛠️ Próximos Passos

1. **Adicionar formulários de edição**
2. **Implementar paginação** na lista
3. **Adicionar autenticação** com login Thymeleaf
4. **Criar dashboard** administrativo
5. **Implementar filtros avançados**

## 📞 Suporte

Caso tenha dúvidas sobre como implementar outras telas com Thymeleaf, consulte a documentação oficial:
- [Thymeleaf Docs](https://www.thymeleaf.org/documentation.html)
- [Spring Boot + Thymeleaf](https://spring.io/guides/gs/serving-web-content/)
