import type { Address } from './auth';
import type { ProductSize } from './product';

/**
 * Contratos de Pedidos (Orders) e DTO de criação.
 * Mapeamento futuro para tabelas Oracle SQL: ORDERS e ORDER_ITEMS.
 */

export type OrderStatus = 'PENDING_PAYMENT' | 'PAID' | 'CANCELED';

export type PaymentMethod = 'PIX' | 'CREDIT_CARD' | 'BOLETO';

/** Tabela relacional equivalente: ORDER_ITEMS */
export interface OrderItem {
  id: string;
  orderId: string;
  productId: string;
  productSlug: string;
  productName: string;
  colorName: string;
  imageUrl: string;
  size: ProductSize;
  quantity: number;
  unitPrice: number;
  originalUnitPrice: number | null;
  subtotal: number;
}

/** Payload mínimo enviado ao back-end para criação de pedido */
export interface CreateOrderItemDTO {
  productId: string;
  size: ProductSize;
  quantity: number;
}

export interface CreateOrderDTO {
  userId?: string | null;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  customerDocument: string;
  shippingAddress: Address;
  paymentMethod: PaymentMethod;
  items: CreateOrderItemDTO[];
}

/** Tabela relacional equivalente: ORDERS */
export interface Order {
  id: string;
  code: string;
  userId: string | null;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  customerDocument: string;
  shippingAddress: Address;
  paymentMethod: PaymentMethod;
  status: OrderStatus;
  subtotal: number;
  discountTotal: number;
  shippingCost: number;
  total: number;
  createdAt: string;
  items: OrderItem[];
}
