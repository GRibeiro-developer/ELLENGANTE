# Contrato de API REST — ELLENGANTE Store

Este documento define os endpoints REST, cabeçalhos, códigos de status HTTP e payloads JSON que o front-end da **ELLENGANTE** (`ellengante-store`) já espera consumir quando `VITE_USE_MOCK=false`.

A modelagem foi estruturada de forma relacional para facilitar a implementação futura do back-end conectado ao **Oracle SQL**.

---

## 1. Configuração Base e Autenticação

- **Base URL:** definida em `.env` via `VITE_API_BASE_URL` (padrão local: `http://localhost:3000/api`)
- **Content-Type:** `application/json`
- **Autenticação:** JWT enviado automaticamente pelo `apiClient` quando presente no `localStorage` (`ellengante_auth_token`):
  ```http
  Authorization: Bearer <jwt_token>
  ```

### Padrão de Erro HTTP

Sempre que uma requisição retornar status `4xx` ou `5xx`, o front-end espera o seguinte formato JSON:

```json
{
  "code": "OUT_OF_STOCK",
  "message": "Estoque insuficiente para \"Blusa Ribana Essencial Off-White\" (tam. P). Disponível: 1.",
  "details": {}
}
```

---

## 2. Catálogo de Produtos e Categorias

### `GET /products`

Lista os produtos aplicando filtros opcionais via query string. Cada variação de cor deve ser retornada como um registro próprio (`Product`).

**Query Params (opcionais):**
| Parâmetro | Tipo | Exemplo | Descrição |
| --- | --- | --- | --- |
| `search` | `string` | `ribana` | Busca textual por nome, cor, categoria, SKU ou descrição |
| `category` | `string` | `blusas` | Slug da categoria (`colecao-destaque`, `camisetas`, `blusas`, `acessorios`) |
| `size` | `string` | `M` | Filtra peças que possuam `stock > 0` para o tamanho (`PP`, `P`, `M`, `G`, `GG`) |
| `inStockOnly` | `boolean` | `true` | Quando `true`, oculta peças em que todos os tamanhos têm `stock === 0` |
| `sort` | `string` | `price_asc` | Ordenação: `newest` (padrão), `price_asc`, `price_desc` |

**Response `200 OK`:**
```json
[
  {
    "id": "prod-001",
    "sku": "ELL-CD-001-OW",
    "slug": "blusa-ribana-essencial-off-white",
    "name": "Blusa Ribana Essencial Off-White",
    "colorName": "Off-White",
    "colorHex": "#F3F1EC",
    "categorySlug": "colecao-destaque",
    "categoryName": "Coleção Destaque",
    "description": "Modelagem ajustada ao corpo em malha canelada encorpada...",
    "composition": "96% Algodão Orgânico, 4% Elastano • Gramatura 240g/m²",
    "price": 189.9,
    "originalPrice": 249.9,
    "isFeatured": true,
    "createdAt": "2026-11-28T10:00:00.000Z",
    "images": [
      {
        "id": "prod-001-img-1",
        "productId": "prod-001",
        "url": "https://cdn.ellengante.com.br/products/prod-001-1.jpg",
        "alt": "Blusa Ribana Essencial Off-White — ângulo 1",
        "sortOrder": 1
      }
    ],
    "sizes": [
      { "id": "prod-001-size-PP", "productId": "prod-001", "size": "PP", "stock": 3 },
      { "id": "prod-001-size-P", "productId": "prod-001", "size": "P", "stock": 5 },
      { "id": "prod-001-size-M", "productId": "prod-001", "size": "M", "stock": 4 },
      { "id": "prod-001-size-G", "productId": "prod-001", "size": "G", "stock": 2 },
      { "id": "prod-001-size-GG", "productId": "prod-001", "size": "GG", "stock": 0 }
    ]
  }
]
```

---

### `GET /products/:slug`

Retorna os detalhes completos de uma peça pelo seu `slug`.

- **Response `200 OK`:** objeto `Product` no mesmo formato do item acima.
- **Response `404 Not Found`:** `{ "code": "PRODUCT_NOT_FOUND", "message": "Peça não encontrada." }`

---

### `GET /categories`

Lista as categorias oficiais exibidas na loja.

**Response `200 OK`:**
```json
[
  {
    "slug": "colecao-destaque",
    "name": "Coleção Destaque",
    "description": "Curadoria sazonal de alfaiataria leve e peças-chave da temporada ELLENGANTE."
  },
  {
    "slug": "camisetas",
    "name": "Camisetas",
    "description": "Algodão pima, modelagens estruturadas e básicos elevados para o dia a dia."
  }
]
```

---

## 3. Autenticação e Sessão

### `POST /auth/login`

**Request Body:**
```json
{
  "email": "cliente@ellengante.com.br",
  "password": "******"
}
```

**Response `200 OK`:**
```json
{
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "user": {
    "id": "usr-demo-001",
    "name": "Clara Mendes",
    "email": "cliente@ellengante.com.br",
    "phone": "(11) 98765-4321",
    "createdAt": "2026-10-15T14:00:00.000Z",
    "defaultAddress": {
      "zipCode": "01415-000",
      "street": "Rua Bela Cintra",
      "number": "1420",
      "complement": "Apto 82",
      "neighborhood": "Consolação",
      "city": "São Paulo",
      "state": "SP"
    }
  }
}
```

- **Response `401 Unauthorized`:** credenciais inválidas.

---

### `POST /auth/register`

**Request Body:**
```json
{
  "name": "Clara Mendes",
  "email": "clara@exemplo.com.br",
  "password": "******",
  "phone": "(11) 98765-4321"
}
```

- **Response `201 Created`:** mesmo payload `AuthSession` (`{ token, user }`).
- **Response `409 Conflict`:** e-mail já cadastrado.

---

### `GET /auth/me`

Requer header `Authorization: Bearer <token>`.

- **Response `200 OK`:** objeto `User`.
- **Response `401 Unauthorized`:** token expirado ou inválido.

---

## 4. Pedidos (Orders)

### `POST /orders`

Cria um novo pedido, valida estoque de cada par `(productId, size)` dentro de uma transação SQL (`SELECT ... FOR UPDATE`), abate o estoque em `PRODUCT_SIZE_STOCK`, grava `ORDERS` + `ORDER_ITEMS` e retorna o pedido consolidado.

**Request Body (`CreateOrderDTO`):**
```json
{
  "userId": "usr-demo-001",
  "customerName": "Clara Mendes",
  "customerEmail": "cliente@ellengante.com.br",
  "customerPhone": "(11) 98765-4321",
  "customerDocument": "390.533.447-05",
  "shippingAddress": {
    "zipCode": "01415-000",
    "street": "Rua Bela Cintra",
    "number": "1420",
    "complement": "Apto 82",
    "neighborhood": "Consolação",
    "city": "São Paulo",
    "state": "SP"
  },
  "paymentMethod": "PIX",
  "items": [
    { "productId": "prod-001", "size": "P", "quantity": 1 },
    { "productId": "prod-003", "size": "M", "quantity": 2 }
  ]
}
```

**Valores permitidos:**
- `paymentMethod`: `"PIX" | "CREDIT_CARD" | "BOLETO"`
- `status` (retornado pelo back-end): `"PENDING_PAYMENT" | "PAID" | "CANCELED"`

**Response `201 Created` (`Order`):**
```json
{
  "id": "ord-1733080000000",
  "code": "ELL-2026-482910",
  "userId": "usr-demo-001",
  "customerName": "Clara Mendes",
  "customerEmail": "cliente@ellengante.com.br",
  "customerPhone": "(11) 98765-4321",
  "customerDocument": "390.533.447-05",
  "shippingAddress": {
    "zipCode": "01415-000",
    "street": "Rua Bela Cintra",
    "number": "1420",
    "complement": "Apto 82",
    "neighborhood": "Consolação",
    "city": "São Paulo",
    "state": "SP"
  },
  "paymentMethod": "PIX",
  "status": "PENDING_PAYMENT",
  "subtotal": 507.9,
  "discountTotal": 140.0,
  "shippingCost": 0,
  "total": 507.9,
  "createdAt": "2026-12-01T19:00:00.000Z",
  "items": [
    {
      "id": "oi-1",
      "orderId": "ord-1733080000000",
      "productId": "prod-001",
      "productSlug": "blusa-ribana-essencial-off-white",
      "productName": "Blusa Ribana Essencial Off-White",
      "colorName": "Off-White",
      "imageUrl": "https://cdn.ellengante.com.br/products/prod-001-1.jpg",
      "size": "P",
      "quantity": 1,
      "unitPrice": 189.9,
      "originalUnitPrice": 249.9,
      "subtotal": 189.9
    }
  ]
}
```

- **Response `409 Conflict`:** estoque insuficiente para algum item (`code: "OUT_OF_STOCK"`).

---

### `GET /users/:userId/orders`

Requer header `Authorization: Bearer <token>`.

- **Response `200 OK`:** array `Order[]` ordenado por `createdAt DESC`.

---

### `GET /orders/:orderId`

Busca um pedido por `id` ou `code`.

- **Response `200 OK`:** objeto `Order`.
- **Response `404 Not Found`:** `{ "code": "ORDER_NOT_FOUND", "message": "Pedido não encontrado." }`

---

## 5. Mapeamento Relacional Sugerido (Oracle SQL)

As entidades em `src/types/` espelham diretamente as seguintes tabelas normalizadas:

| Tabela Oracle SQL | Chave Primária / Única | Relacionamentos |
| --- | --- | --- |
| `CATEGORIES` | `SLUG` (PK) | 1:N com `PRODUCTS` |
| `PRODUCTS` | `ID` (PK), `SKU` (UK), `SLUG` (UK) | FK `CATEGORY_SLUG -> CATEGORIES(SLUG)` |
| `PRODUCT_IMAGES` | `ID` (PK) | FK `PRODUCT_ID -> PRODUCTS(ID)` |
| `PRODUCT_SIZE_STOCK` | `ID` (PK), UK `(PRODUCT_ID, SIZE_CODE)` | FK `PRODUCT_ID -> PRODUCTS(ID)` + `CHECK (STOCK >= 0)` |
| `USERS` | `ID` (PK), `EMAIL` (UK) | 1:N com `USER_ADDRESSES` e `ORDERS` |
| `USER_ADDRESSES` | `ID` (PK) | FK `USER_ID -> USERS(ID)` |
| `ORDERS` | `ID` (PK), `CODE` (UK) | FK `USER_ID -> USERS(ID)` (nullable para checkout convidado) |
| `ORDER_ITEMS` | `ID` (PK) | FK `ORDER_ID -> ORDERS(ID)`, FK `PRODUCT_ID -> PRODUCTS(ID)` |
