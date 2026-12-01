/// <reference types="vite/client" />

/**
 * Tipagem estrita das variáveis de ambiente expostas pelo Vite.
 * Garante autocomplete e segurança em tempo de compilação ao acessar import.meta.env.
 */
interface ImportMetaEnv {
  readonly VITE_API_BASE_URL: string;
  readonly VITE_USE_MOCK: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
