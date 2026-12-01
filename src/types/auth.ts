/**
 * Contratos de autenticação, cliente e endereço.
 * Mapeamento futuro para tabelas Oracle SQL: USERS e USER_ADDRESSES.
 */

export interface Address {
  zipCode: string;
  street: string;
  number: string;
  complement?: string;
  neighborhood: string;
  city: string;
  state: string;
}

export interface User {
  id: string;
  name: string;
  email: string;
  phone?: string;
  createdAt: string;
  defaultAddress?: Address;
}

export interface LoginCredentials {
  email: string;
  password: string;
}

export interface RegisterData {
  name: string;
  email: string;
  password: string;
  phone?: string;
}

export interface AuthSession {
  token: string;
  user: User;
}
