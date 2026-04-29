# Análise de Segurança - Fluxo de Pedidos

## 📋 Resumo Executivo

O fluxo de pedidos está **parcialmente seguro**. Pedidos são corretamente armazenados no banco de dados PostgreSQL e os dados de guests são salvos em localStorage para recuperação. No entanto, existem **3 vulnerabilidades críticas** que precisam ser abordadas, principalmente relacionadas à falta de validação de propriedade de pedidos para guest checkouts e ausência de mecanismo de recovery via email.

---

## 🔄 Fluxo Atual de Pedidos

### 1. **Criação de Pedido (CheckoutPage.tsx)**

```
Frontend (Guest/Logado)
    ↓
CheckoutPage.tsx
    ├─ Valida dados de entrega (isComplete)
    ├─ Valida carrinho não vazio
    ├─ Cria OrderCreatePayload com items do carrinho
    └─ Chama OrderService.createOrder(payload)
```

**Código relevante:**
```typescript
const orderPayload: OrderCreatePayload = {
    clientName: deliveryData.fullName,
    clientEmail: deliveryData.email,
    clientPhone: deliveryData.phone,
    clientCpf: deliveryData.cpf,
    // ... mais dados
    items: cart.map(item => ({
        productId: item.id,
        quantity: item.quantity
    }))
};

const response = await OrderService.createOrder(orderPayload);

// Se guest, salva ID em localStorage
if (!isAuthenticated) {
    const guestOrders = JSON.parse(localStorage.getItem('@LocalCommerce:guestOrders') || '[]');
    guestOrders.push(order.id);
    localStorage.setItem('@LocalCommerce:guestOrders', JSON.stringify(guestOrders));
}

clearCart(); // 👍 Limpa carrinho após sucesso
navigate(`/orders/${order.id}`);
```

### 2. **Backend - Criação e Persistência (OrderService.java)**

```
POST /api/orders
    ↓
OrderService.createOrder()
    ├─ Cria entidade Order
    ├─ Associa ao User se autenticado (nullable)
    ├─ Valida e processa items:
    │  ├─ Busca produto
    │  ├─ Valida estoque (SQL com FOR UPDATE lock)
    │  ├─ Atualiza estoque no DB
    │  └─ Cria OrderItem
    ├─ Valida valor mínimo
    ├─ Salva Order em DB (PostgreSQL)
    └─ Se PIX: cria payment via Mercado Pago
```

**Estrutura de Banco:**
```
Table: orders
├─ id (UUID) - Primary Key
├─ user_id (nullable) - FK para users
├─ clientName, clientEmail, clientPhone, clientCpf
├─ address, number, neighborhood, city, state, cep
├─ total (BigDecimal)
├─ paymentMethod (PIX, CASH, CARD_ON_DELIVERY)
├─ status (PENDING, PAID, SHIPPED, DELIVERED, CANCELLED)
├─ paymentId (para Mercado Pago)
└─ createdAt
```

### 3. **Recuperação de Pedidos (OrdersPage.tsx)**

**Para usuários logados:**
```typescript
if (isAuthenticated && token) {
    OrderService.getMyOrders() → GET /api/orders/my-orders
    // Backend valida via SecurityContextHolder
}
```

**Para guests:**
```typescript
const rawData = localStorage.getItem('@LocalCommerce:guestOrders');
// Faz split e busca cada pedido individualmente
for (const id of savedItems) {
    const response = await OrderService.getOrderById(id);
    // GET /api/orders/{id} (SEM autenticação)
}
```

---

## 🔴 Vulnerabilidades Identificadas

### **CRÍTICA #1: Falta de Validação de Propriedade para Guests**

**Risco:** Um atacante pode fazer força bruta ou descobrir UUIDs de outros guests e acessar seus pedidos

**Cenário de Ataque:**
1. Atacante faz um pedido guest legítimo → recebe UUID (ex: `123e4567-e89b-12d3-a456-426614174000`)
2. Modifica ligeiramente o UUID ou tenta UUIDs sequenciais
3. Chama `GET /api/orders/{uuid_aleatório}` → sem autenticação, backend retorna dados completos
4. Acessa informações sensíveis: CPF, endereço, telefone, dados de pagamento

**Código vulnerável (OrderController.java):**
```java
@GetMapping("/{id}")
public ResponseEntity<OrderCheckoutResponseDTO> getOrderById(@PathVariable UUID id) {
    Order order = orderService.getOrderById(id); // ❌ Sem validação de propriedade
    // Retorna dados do pedido para QUALQUER pessoa que souber o UUID
    return ResponseEntity.ok(new OrderCheckoutResponseDTO(...));
}
```

**Impacto:** 🔴 ALTA - Exposição de dados pessoais de clientes

---

### **CRÍTICA #2: Perda de Dados em Limpeza de LocalStorage**

**Risco:** Se o usuário limpar localStorage (manualmente ou por browser/extensão), perde acesso permanente ao histórico de pedidos

**Cenários problemmáticos:**
1. Usuário limpa cache/cookies do navegador
2. Navegador atualiza/sincroniza dados e limpa localStorage
3. Extensão de privacidade limpa localStorage periodicamente
4. Troca de dispositivo/navegador

**Código relevante (CheckoutPage.tsx):**
```typescript
// Salva em localStorage - sem backup ou recovery
if (!isAuthenticated) {
    const guestOrders = JSON.parse(localStorage.getItem('@LocalCommerce:guestOrders') || '[]');
    guestOrders.push(order.id); // <-- Único backup é localStorage
    localStorage.setItem('@LocalCommerce:guestOrders', JSON.stringify(guestOrders));
}
```

**Impacto:** 🟠 MÉDIA - Usuário não pode rastrear pedido no novo dispositivo/navegador

---

### **CRÍTICA #3: Sem Mecanismo de Recovery (Email/CPF)**

**Risco:** Guests não possuem forma de recuperar acesso ao histórico sem localStorage

**Problema:**
- Guests não possuem conta/senha
- Único identificador é localStorage
- Não há endpoint tipo "Buscar meu pedido por CPF + Email"
- Usuário perde acesso em: troca de navegador, limpeza de cache, novo dispositivo

**Impacto:** 🟠 MÉDIA - Experiência de usuário ruim, possível perda de rastreamento de pedido

---

## 🟢 Pontos Positivos

✅ **Dados persistidos no banco** - Pedidos salvos em PostgreSQL, não apenas em localStorage
✅ **Carrinho limpo após pedido** - Evita double purchase (`clearCart()`)
✅ **Lock pessimista no estoque** - `findByIdForUpdate()` previne race conditions
✅ **Validação de valor mínimo** - Validado no backend antes de salvar
✅ **Usuários logados protegidos** - `getMyOrders()` valida via `SecurityContextHolder`
✅ **Integridade de transação** - `@Transactional` garante atomicidade

---

## 📊 Matriz de Risco

| Vulnerabilidade | Severidade | Probabilidade | Impacto | Recomendação |
|----------------|-----------|--------------|--------|--------------|
| Acesso desautorizado a pedido guest | CRÍTICA | MÉDIA | ALTO | Validação de propriedade no backend |
| Perda de dados em local storage | MÉDIA | ALTA | MÉDIO | Token de compartilhamento + Email recovery |
| Sem recovery por email | MÉDIA | ALTA | MÉDIO | Implement email lookup endpoint |

---

## ✅ Recomendações de Segurança

### **1. IMPLEMENTAR VALIDAÇÃO DE PROPRIEDADE (CRÍTICA)**

Adicionar verificação no backend para confirmar que guest é o dono do pedido:

```java
// OrderController.java
@GetMapping("/{id}")
public ResponseEntity<OrderCheckoutResponseDTO> getOrderById(
    @PathVariable UUID id,
    @RequestParam(required = false) String email,
    @RequestParam(required = false) String cpf) {
    
    Order order = orderService.getOrderById(id);
    
    // Se não autenticado, validar propriedade do guest
    var auth = SecurityContextHolder.getContext().getAuthentication();
    if (auth == null || !(auth.getPrincipal() instanceof User)) {
        // Guest access - validar email/CPF
        if (order.getUser() == null && 
            (email == null || cpf == null || 
             !order.getClientEmail().equalsIgnoreCase(email) || 
             !order.getClientCpf().equals(cpf))) {
            throw new AccessDeniedException("Não autorizado");
        }
    } else {
        // Usuário logado - validar se é dono
        User user = (User) auth.getPrincipal();
        if (order.getUser() != null && !order.getUser().getId().equals(user.getId())) {
            throw new AccessDeniedException("Não autorizado");
        }
    }
    
    return ResponseEntity.ok(new OrderCheckoutResponseDTO(...));
}
```

**Impacto:** Bloqueia acesso não-autorizado a pedidos alheios

---

### **2. ADICIONAR BUSCA DE PEDIDO POR EMAIL/CPF**

```java
// OrderController.java
@PostMapping("/search")
public ResponseEntity<List<OrderResponseDTO>> searchOrders(
    @RequestBody OrderSearchRequest request) {
    
    List<Order> orders = orderRepository.findByClientEmailAndClientCpf(
        request.email(),
        request.cpf()
    );
    
    return ResponseEntity.ok(
        orders.stream()
            .map(OrderResponseDTO::new)
            .toList()
    );
}
```

**Frontend (OrdersPage.tsx):**
```typescript
const handleSearchByEmail = async (email: string, cpf: string) => {
    const orders = await OrderService.searchOrders(email, cpf);
    setHistory(orders);
};
```

---

### **3. COMPARTILHAMENTO SEGURO VIA TOKEN**

Adicionar feature de "Link de Rastreamento Compartilhável":

```java
// Novo campo na Order
@Column(unique = true)
private String trackingToken; // Hash seguro, única vez de uso

// Ao criar pedido
newOrder.setTrackingToken(generateSecureToken());

// Endpoint público
@GetMapping("/track/{token}")
public ResponseEntity<OrderCheckoutResponseDTO> trackByToken(
    @PathVariable String token) {
    Order order = orderRepository.findByTrackingToken(token)
        .orElseThrow(() -> new ResourceNotFoundException("Invalid token"));
    return ResponseEntity.ok(...);
}
```

**Benefício:** Guest pode compartilhar link seguro sem expor email/CPF

---

### **4. ADICIONAR EXPIRAÇÃO E AUDITORIA**

```java
// Adicionar a Order
@Column(name = "created_at")
private LocalDateTime createdAt;

@Column(name = "last_accessed_at")
private LocalDateTime lastAccessedAt;

// Limpar localStorage após 30 dias
const guestOrders = localStorage.getItem('@LocalCommerce:guestOrders');
if (guestOrders) {
    const orders = JSON.parse(guestOrders);
    const now = new Date().getTime();
    const thirtyDaysMs = 30 * 24 * 60 * 60 * 1000;
    
    const validOrders = orders.filter(order => {
        const createdTime = new Date(order.createdAt).getTime();
        return (now - createdTime) < thirtyDaysMs;
    });
    
    localStorage.setItem('@LocalCommerce:guestOrders', JSON.stringify(validOrders));
}
```

---

## 📈 Impacto nas Conversões

**Sem recovery de pedido (atual):**
- ❌ Usuário muda de navegador → Perde histórico
- ❌ Usuário em mobile acessa desktop → Não vê pedido anterior
- ❌ Browser limpa cache → Acesso perdido

**Com email recovery (recomendado):**
- ✅ Qualquer dispositivo pode recuperar
- ✅ Suporte pode ajudar com "Qual seu email?"
- ✅ Maior confiança no e-commerce

---

## 🔒 Checklist de Implementação

- [ ] Adicionar validação de propriedade no `GET /api/orders/{id}`
- [ ] Implementar `POST /api/orders/search` com email/CPF
- [ ] Adicionar `trackingToken` na entidade Order
- [ ] Implementar `GET /api/orders/track/{token}`
- [ ] Adicionar expiração de IDs em localStorage (30 dias)
- [ ] Testes de segurança (force brute UUID, acesso cruzado)
- [ ] Logs de auditoria para acesso a pedidos
- [ ] Documentação de fluxo no README

---

## 🧪 Testes Recomendados

```bash
# Teste 1: Validar que guest não acessa pedido de outro guest
POST /api/orders → Guest A cria pedido (UUID-A)
GET /api/orders/UUID-B → Guest B tenta acessar pedido de Guest A
# Esperado: 403 Forbidden (implementar)

# Teste 2: Validar que logado não acessa pedido de outro logado
GET /api/orders/UUID-USER-B → User A tenta acessar pedido de User B  
# Esperado: 403 Forbidden (já validado via SecurityContextHolder)

# Teste 3: Busca por email
POST /api/orders/search {email, cpf} → Retorna todos os pedidos do guest
# Esperado: Lista ordenada por data

# Teste 4: Link compartilhável
GET /api/orders/track/TOKEN → Acesso público sem email
# Esperado: 200 OK + dados do pedido
```

---

## 💡 Conclusão

**Status Atual:** 🟡 PARCIALMENTE SEGURO

O fluxo de pedidos **não está perdendo dados** (estão salvos no DB), mas **falta validação de acesso** para guests. A implementação das recomendações acima (especialmente #1 e #2) tornará o sistema seguro e confiável.

**Prioridade: ALTA** - Implementar antes de produção com real traffic
