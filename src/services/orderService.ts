import type { CreateOrderDTO, Order, OrderItem, OrderStatus } from '../types/order';
import { getDiscountAmount } from '../utils/formatCurrency';
import { ApiError, USE_MOCK, apiClient, simulateNetworkDelay } from './apiClient';
import { decrementMockProductStock, getMockProductsStore } from './productService';

/**
 * Camada de serviço de Pedidos (Orders).
 *
 * Responsabilidade:
 * - Criar pedidos validando estoque e abatendo quantidades no modo mock;
 * - Consultar o histórico de pedidos de um usuário autenticado;
 * - Consultar um pedido individual por ID para a tela de confirmação.
 */

const MOCK_ORDERS_STORAGE_KEY = 'ellengante_mock_orders_v1';

/** Regra simples de frete grátis acima de R$ 350,00 */
export const FREE_SHIPPING_THRESHOLD = 350;
export const STANDARD_SHIPPING_COST = 24.9;

export function calculateShippingCost(subtotal: number): number {
  if (subtotal <= 0) return 0;
  return subtotal >= FREE_SHIPPING_THRESHOLD ? 0 : STANDARD_SHIPPING_COST;
}

const DEFAULT_DEMO_ORDERS: Order[] = [
  {
    id: 'ord-demo-1001',
    code: 'ELL-2026-1001',
    userId: 'usr-demo-001',
    customerName: 'Clara Mendes',
    customerEmail: 'cliente@ellengante.com.br',
    customerPhone: '(11) 98765-4321',
    customerDocument: '390.533.447-05',
    shippingAddress: {
      zipCode: '01415-000',
      street: 'Rua Bela Cintra',
      number: '1420',
      complement: 'Apto 82',
      neighborhood: 'Consolação',
      city: 'São Paulo',
      state: 'SP',
    },
    paymentMethod: 'PIX',
    status: 'PAID',
    subtotal: 348.9,
    discountTotal: 100.0,
    shippingCost: 24.9,
    total: 373.8,
    createdAt: '2026-11-18T16:40:00.000Z',
    items: [
      {
        id: 'oi-demo-1',
        orderId: 'ord-demo-1001',
        productId: 'prod-001',
        productSlug: 'blusa-ribana-essencial-off-white',
        productName: 'Blusa Ribana Essencial Off-White',
        colorName: 'Off-White',
        imageUrl:
          'https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?auto=format&fit=crop&w=900&q=80',
        size: 'P',
        quantity: 1,
        unitPrice: 189.9,
        originalUnitPrice: 249.9,
        subtotal: 189.9,
      },
      {
        id: 'oi-demo-2',
        orderId: 'ord-demo-1001',
        productId: 'prod-003',
        productSlug: 'camiseta-pima-minimalista-branca',
        productName: 'Camiseta Pima Minimalista Branca',
        colorName: 'Branca',
        imageUrl:
          'https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?auto=format&fit=crop&w=900&q=80',
        size: 'M',
        quantity: 1,
        unitPrice: 159.0,
        originalUnitPrice: 199.0,
        subtotal: 159.0,
      },
    ],
  },
];

function getMockOrders(): Order[] {
  try {
    const raw = localStorage.getItem(MOCK_ORDERS_STORAGE_KEY);
    if (!raw) {
      localStorage.setItem(MOCK_ORDERS_STORAGE_KEY, JSON.stringify(DEFAULT_DEMO_ORDERS));
      return [...DEFAULT_DEMO_ORDERS];
    }
    const parsed = JSON.parse(raw) as Order[];
    return Array.isArray(parsed) ? parsed : [...DEFAULT_DEMO_ORDERS];
  } catch {
    return [...DEFAULT_DEMO_ORDERS];
  }
}

function saveMockOrders(orders: Order[]): void {
  try {
    localStorage.setItem(MOCK_ORDERS_STORAGE_KEY, JSON.stringify(orders));
  } catch {
    // Ignora falha de quota
  }
}

function generateOrderCode(): string {
  const year = new Date().getFullYear();
  const suffix = Math.floor(100000 + Math.random() * 900000);
  return `ELL-${year}-${suffix}`;
}

export const orderService = {
  /** Cria um novo pedido, valida/abate estoque e grava no histórico. */
  async createOrder(payload: CreateOrderDTO): Promise<Order> {
    if (!USE_MOCK) {
      return apiClient.post<Order>('/orders', payload);
    }

    await simulateNetworkDelay(280, 400);

    if (!payload.items || payload.items.length === 0) {
      throw new ApiError(400, 'O carrinho está vazio.', 'EMPTY_CART');
    }

    const catalogSnapshot = getMockProductsStore();
    const orderId = `ord-${Date.now()}`;
    const orderCode = generateOrderCode();

    const orderItems: OrderItem[] = payload.items.map((item, index) => {
      const product = catalogSnapshot.find((p) => p.id === item.productId);
      if (!product) {
        throw new ApiError(
          404,
          `Produto não encontrado ao fechar pedido (${item.productId}).`,
          'PRODUCT_NOT_FOUND',
        );
      }
      const primaryImage = product.images[0]?.url || '';
      return {
        id: `${orderId}-item-${index + 1}`,
        orderId,
        productId: product.id,
        productSlug: product.slug,
        productName: product.name,
        colorName: product.colorName,
        imageUrl: primaryImage,
        size: item.size,
        quantity: item.quantity,
        unitPrice: product.price,
        originalUnitPrice: product.originalPrice,
        subtotal: Number((product.price * item.quantity).toFixed(2)),
      };
    });

    // Valida estoque em tempo real e abate quantidades no mock
    decrementMockProductStock(payload.items);

    const subtotal = Number(
      orderItems.reduce((acc, item) => acc + item.subtotal, 0).toFixed(2),
    );
    const discountTotal = Number(
      orderItems
        .reduce(
          (acc, item) =>
            acc + getDiscountAmount(item.originalUnitPrice, item.unitPrice) * item.quantity,
          0,
        )
        .toFixed(2),
    );
    const shippingCost = calculateShippingCost(subtotal);
    const total = Number((subtotal + shippingCost).toFixed(2));

    const status: OrderStatus =
      payload.paymentMethod === 'CREDIT_CARD' ? 'PAID' : 'PENDING_PAYMENT';

    const newOrder: Order = {
      id: orderId,
      code: orderCode,
      userId: payload.userId ?? null,
      customerName: payload.customerName.trim(),
      customerEmail: payload.customerEmail.trim().toLowerCase(),
      customerPhone: payload.customerPhone.trim(),
      customerDocument: payload.customerDocument.trim(),
      shippingAddress: { ...payload.shippingAddress },
      paymentMethod: payload.paymentMethod,
      status,
      subtotal,
      discountTotal,
      shippingCost,
      total,
      createdAt: new Date().toISOString(),
      items: orderItems,
    };

    const existingOrders = getMockOrders();
    saveMockOrders([newOrder, ...existingOrders]);

    return newOrder;
  },

  /** Lista pedidos pertencentes ao cliente logado (ordenados do mais recente ao mais antigo). */
  async getOrdersByUser(userId: string): Promise<Order[]> {
    if (!USE_MOCK) {
      return apiClient.get<Order[]>(`/users/${encodeURIComponent(userId)}/orders`);
    }

    await simulateNetworkDelay();

    const orders = getMockOrders();
    return orders
      .filter((order) => order.userId === userId)
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  },

  /** Busca um pedido específico pelo ID ou código (usado na confirmação `/pedido/:orderId`). */
  async getOrderById(orderId: string): Promise<Order> {
    if (!USE_MOCK) {
      return apiClient.get<Order>(`/orders/${encodeURIComponent(orderId)}`);
    }

    await simulateNetworkDelay();

    const orders = getMockOrders();
    const found = orders.find((order) => order.id === orderId || order.code === orderId);

    if (!found) {
      throw new ApiError(404, 'Pedido não encontrado.', 'ORDER_NOT_FOUND');
    }

    return found;
  },
};
