import { useEffect, useState } from 'react';

/**
 * Hook utilitário para atrasar atualizações de valores que mudam com alta frequência
 * (como o campo de busca no cabeçalho), evitando chamadas desnecessárias à API.
 */
export function useDebounce<T>(value: T, delayMs = 300): T {
  const [debouncedValue, setDebouncedValue] = useState<T>(value);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setDebouncedValue(value);
    }, delayMs);

    return () => {
      window.clearTimeout(timer);
    };
  }, [value, delayMs]);

  return debouncedValue;
}
