import { useState } from 'react';
import type { FormEvent } from 'react';
import { Navigate, useLocation, useNavigate } from 'react-router-dom';
import { Button } from '../components/ui/Button';
import { Input } from '../components/ui/Input';
import { useAuth } from '../context/AuthContext';
import { formatPhone, isValidEmail } from '../utils/validators';

/**
 * Página de Autenticação e Cadastro (`/login`).
 * Consome `useAuth()` -> `authService` (suporte completo a modo mock e futura API REST).
 */

type AuthTab = 'login' | 'register';

interface LocationState {
  from?: { pathname: string };
}

export function Login() {
  const { isAuthenticated, login, register } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const state = location.state as LocationState | null;
  const redirectTo = state?.from?.pathname || '/minha-conta';

  const [tab, setTab] = useState<AuthTab>('login');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  if (isAuthenticated) {
    return <Navigate to={redirectTo} replace />;
  }

  function handleFillDemoAccount() {
    setTab('login');
    setEmail('cliente@ellengante.com.br');
    setPassword('123456');
    setErrorMessage(null);
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setErrorMessage(null);

    if (!isValidEmail(email)) {
      setErrorMessage('Informe um endereço de e-mail válido.');
      return;
    }

    if (password.length < 6) {
      setErrorMessage('A senha deve ter pelo menos 6 caracteres.');
      return;
    }

    if (tab === 'register' && name.trim().length < 3) {
      setErrorMessage('Informe seu nome completo.');
      return;
    }

    setIsSubmitting(true);
    try {
      if (tab === 'login') {
        await login({ email, password });
      } else {
        await register({ name, email, password, phone });
      }
      navigate(redirectTo, { replace: true });
    } catch (err) {
      setErrorMessage(
        err instanceof Error ? err.message : 'Não foi possível concluir a autenticação.',
      );
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <div className="mx-auto max-w-md px-4 py-14 sm:px-6 sm:py-20">
      <div className="border border-neutral-200 bg-white p-6 sm:p-8">
        <div className="mb-6 text-center">
          <p className="text-[11px] uppercase tracking-[0.22em] text-neutral-400">
            Área do Cliente
          </p>
          <h1 className="mt-1.5 text-xl font-normal text-[#111111]">
            {tab === 'login' ? 'Entrar na ELLENGANTE' : 'Criar sua conta'}
          </h1>
        </div>

        {/* Alternador de Aba */}
        <div className="mb-6 grid grid-cols-2 border border-neutral-200">
          <button
            type="button"
            onClick={() => {
              setTab('login');
              setErrorMessage(null);
            }}
            className={[
              'h-10 text-xs font-medium uppercase tracking-[0.12em] transition-colors',
              tab === 'login'
                ? 'bg-[#111111] text-white'
                : 'bg-white text-neutral-600 hover:text-[#111111]',
            ].join(' ')}
          >
            Entrar
          </button>
          <button
            type="button"
            onClick={() => {
              setTab('register');
              setErrorMessage(null);
            }}
            className={[
              'h-10 text-xs font-medium uppercase tracking-[0.12em] transition-colors',
              tab === 'register'
                ? 'bg-[#111111] text-white'
                : 'bg-white text-neutral-600 hover:text-[#111111]',
            ].join(' ')}
          >
            Cadastrar
          </button>
        </div>

        {errorMessage && (
          <div className="mb-5 border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs text-red-700">
            {errorMessage}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          {tab === 'register' && (
            <Input
              label="Nome completo"
              type="text"
              required
              autoComplete="name"
              placeholder="Ex.: Clara Mendes"
              value={name}
              onChange={(event) => setName(event.target.value)}
            />
          )}

          <Input
            label="E-mail"
            type="email"
            required
            autoComplete="email"
            placeholder="voce@exemplo.com.br"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
          />

          {tab === 'register' && (
            <Input
              label="Telefone"
              type="tel"
              autoComplete="tel"
              placeholder="(11) 99999-9999"
              value={phone}
              onChange={(event) => setPhone(formatPhone(event.target.value))}
            />
          )}

          <Input
            label="Senha"
            type="password"
            required
            autoComplete={tab === 'login' ? 'current-password' : 'new-password'}
            placeholder="Mínimo de 6 caracteres"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
          />

          <Button type="submit" fullWidth size="lg" isLoading={isSubmitting} className="mt-2">
            {tab === 'login' ? 'Entrar' : 'Criar conta'}
          </Button>
        </form>

        {/* Atalho de Conta Demo para testes locais */}
        <div className="mt-6 border-t border-neutral-200 pt-5 text-center">
          <p className="text-[11px] text-neutral-500">
            Ambiente de demonstração: <span className="font-medium text-[#111111]">cliente@ellengante.com.br</span> /{' '}
            <span className="font-medium text-[#111111]">123456</span>
          </p>
          <button
            type="button"
            onClick={handleFillDemoAccount}
            className="mt-2 text-[11px] font-medium uppercase tracking-[0.12em] text-[#111111] underline underline-offset-4 hover:opacity-75"
          >
            Preencher conta de demonstração
          </button>
        </div>
      </div>
    </div>
  );
}
