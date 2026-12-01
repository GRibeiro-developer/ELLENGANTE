import type { AuthSession, LoginCredentials, RegisterData, User } from '../types/auth';
import { AUTH_TOKEN_KEY, ApiError, USE_MOCK, apiClient, simulateNetworkDelay } from './apiClient';

/**
 * Camada de serviço de Autenticação e Sessão do Cliente.
 *
 * Responsabilidade:
 * - Realizar login, cadastro e recuperação da sessão ativa;
 * - Em modo mock, gerencia usuários simulados em localStorage com uma conta
 *   demonstrativa pré-cadastrada (`cliente@ellengante.com.br` / `123456`).
 */

const MOCK_USERS_STORAGE_KEY = 'ellengante_mock_users_v1';
const AUTH_USER_STORAGE_KEY = 'ellengante_auth_user';

interface MockStoredUser extends User {
  password: string;
}

const DEFAULT_DEMO_USERS: MockStoredUser[] = [
  {
    id: 'usr-demo-001',
    name: 'Clara Mendes',
    email: 'cliente@ellengante.com.br',
    password: '123456',
    phone: '(11) 98765-4321',
    createdAt: '2026-10-15T14:00:00.000Z',
    defaultAddress: {
      zipCode: '01415-000',
      street: 'Rua Bela Cintra',
      number: '1420',
      complement: 'Apto 82',
      neighborhood: 'Consolação',
      city: 'São Paulo',
      state: 'SP',
    },
  },
];

function getMockUsers(): MockStoredUser[] {
  try {
    const raw = localStorage.getItem(MOCK_USERS_STORAGE_KEY);
    if (!raw) {
      localStorage.setItem(MOCK_USERS_STORAGE_KEY, JSON.stringify(DEFAULT_DEMO_USERS));
      return [...DEFAULT_DEMO_USERS];
    }
    const parsed = JSON.parse(raw) as MockStoredUser[];
    return Array.isArray(parsed) && parsed.length > 0 ? parsed : [...DEFAULT_DEMO_USERS];
  } catch {
    return [...DEFAULT_DEMO_USERS];
  }
}

function saveMockUsers(users: MockStoredUser[]): void {
  try {
    localStorage.setItem(MOCK_USERS_STORAGE_KEY, JSON.stringify(users));
  } catch {
    // Ignora falha de quota
  }
}

function toPublicUser(stored: MockStoredUser): User {
  const { password: _removed, ...publicUser } = stored;
  return publicUser;
}

function persistSession(session: AuthSession): void {
  try {
    localStorage.setItem(AUTH_TOKEN_KEY, session.token);
    localStorage.setItem(AUTH_USER_STORAGE_KEY, JSON.stringify(session.user));
  } catch {
    // Ignora falha de quota
  }
}

export const authService = {
  /** Autentica um cliente e persiste o token + perfil da sessão. */
  async login(credentials: LoginCredentials): Promise<AuthSession> {
    if (!USE_MOCK) {
      const session = await apiClient.post<AuthSession>('/auth/login', credentials);
      persistSession(session);
      return session;
    }

    await simulateNetworkDelay();

    const normalizedEmail = credentials.email.trim().toLowerCase();
    const users = getMockUsers();
    const found = users.find(
      (user) =>
        user.email.toLowerCase() === normalizedEmail && user.password === credentials.password,
    );

    if (!found) {
      throw new ApiError(
        401,
        'E-mail ou senha inválidos. Verifique suas credenciais e tente novamente.',
        'INVALID_CREDENTIALS',
      );
    }

    const session: AuthSession = {
      token: `mock-jwt-${found.id}-${Date.now()}`,
      user: toPublicUser(found),
    };
    persistSession(session);
    return session;
  },

  /** Cadastra um novo cliente e já retorna autenticado. */
  async register(data: RegisterData): Promise<AuthSession> {
    if (!USE_MOCK) {
      const session = await apiClient.post<AuthSession>('/auth/register', data);
      persistSession(session);
      return session;
    }

    await simulateNetworkDelay();

    const normalizedEmail = data.email.trim().toLowerCase();
    const users = getMockUsers();
    const alreadyExists = users.some((user) => user.email.toLowerCase() === normalizedEmail);

    if (alreadyExists) {
      throw new ApiError(
        409,
        'Já existe uma conta cadastrada com este e-mail.',
        'EMAIL_ALREADY_EXISTS',
      );
    }

    const newUser: MockStoredUser = {
      id: `usr-${Date.now()}`,
      name: data.name.trim(),
      email: normalizedEmail,
      password: data.password,
      phone: data.phone?.trim() || undefined,
      createdAt: new Date().toISOString(),
    };

    saveMockUsers([...users, newUser]);

    const session: AuthSession = {
      token: `mock-jwt-${newUser.id}-${Date.now()}`,
      user: toPublicUser(newUser),
    };
    persistSession(session);
    return session;
  },

  /** Recupera o usuário autenticado atualmente (se houver token válido). */
  async getCurrentUser(): Promise<User | null> {
    const token = localStorage.getItem(AUTH_TOKEN_KEY);
    if (!token) return null;

    if (!USE_MOCK) {
      try {
        return await apiClient.get<User>('/auth/me');
      } catch {
        authService.logout();
        return null;
      }
    }

    await simulateNetworkDelay(120, 220);

    try {
      const rawUser = localStorage.getItem(AUTH_USER_STORAGE_KEY);
      if (!rawUser) return null;
      return JSON.parse(rawUser) as User;
    } catch {
      return null;
    }
  },

  /** Encerra a sessão local do cliente. */
  logout(): void {
    try {
      localStorage.removeItem(AUTH_TOKEN_KEY);
      localStorage.removeItem(AUTH_USER_STORAGE_KEY);
    } catch {
      // Ignora erro
    }
  },
};
