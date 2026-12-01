import { Link } from 'react-router-dom';
import { MessageCircle } from 'lucide-react';

/**
 * Rodapé editorial da marca ELLENGANTE.
 * Contém links institucionais, canais de atendimento, selos de pagamento e redes sociais.
 */

const PAYMENT_BADGES = ['Pix', 'Visa', 'Mastercard', 'Elo', 'Amex', 'Boleto'] as const;

export function Footer() {
  return (
    <footer className="mt-20 border-t border-neutral-200 bg-white">
      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-4">
          {/* Identidade da Marca */}
          <div className="space-y-4 md:col-span-2">
            <Link
              to="/"
              className="inline-block text-base font-medium uppercase tracking-[0.3em] text-[#111111]"
            >
              ELLENGANTE
            </Link>
            <p className="max-w-md text-xs leading-relaxed text-neutral-600">
              Moda contemporânea guiada pelo essencial. Peças de modelagem limpa, tecidos naturais e
              produção consciente desenhadas para atravessar estações.
            </p>
            <div className="space-y-1 text-xs text-neutral-500">
              <p>
                Atendimento:{' '}
                <a
                  href="mailto:contato@ellengante.com.br"
                  className="text-[#111111] underline-offset-4 hover:underline"
                >
                  contato@ellengante.com.br
                </a>
              </p>
              <p>Segunda a sexta, das 9h às 18h • @ellengante</p>
            </div>
          </div>

          {/* Links Institucionais */}
          <div className="space-y-3">
            <h2 className="text-[11px] font-medium uppercase tracking-[0.16em] text-[#111111]">
              Informações
            </h2>
            <ul className="space-y-2.5 text-xs text-neutral-600">
              <li>
                <Link
                  to="/institucional/contato"
                  className="transition-colors hover:text-[#111111]"
                >
                  Contato
                </Link>
              </li>
              <li>
                <Link
                  to="/institucional/envio-e-devolucoes"
                  className="transition-colors hover:text-[#111111]"
                >
                  Envio e Devoluções
                </Link>
              </li>
              <li>
                <Link
                  to="/institucional/politica-da-loja"
                  className="transition-colors hover:text-[#111111]"
                >
                  Política da Loja
                </Link>
              </li>
              <li>
                <Link
                  to="/institucional/metodos-de-pagamento"
                  className="transition-colors hover:text-[#111111]"
                >
                  Métodos de pagamento
                </Link>
              </li>
            </ul>
          </div>

          {/* Redes Sociais e Pagamentos */}
          <div className="space-y-6">
            <div className="space-y-3">
              <h2 className="text-[11px] font-medium uppercase tracking-[0.16em] text-[#111111]">
                Acompanhe @ellengante
              </h2>
              <div className="flex items-center gap-3">
                <a
                  href="https://instagram.com/ellengante"
                  target="_blank"
                  rel="noreferrer"
                  aria-label="Instagram da ELLENGANTE"
                  className="flex h-9 w-9 items-center justify-center border border-neutral-200 text-neutral-700 transition-colors hover:border-[#111111] hover:text-[#111111]"
                >
                  <svg
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.8"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    className="h-4 w-4"
                    aria-hidden="true"
                  >
                    <rect width="20" height="20" x="2" y="2" rx="5" ry="5" />
                    <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
                    <line x1="17.5" x2="17.51" y1="6.5" y2="6.5" />
                  </svg>
                </a>
                <a
                  href="https://tiktok.com/@ellengante"
                  target="_blank"
                  rel="noreferrer"
                  aria-label="TikTok da ELLENGANTE"
                  className="flex h-9 w-9 items-center justify-center border border-neutral-200 text-neutral-700 transition-colors hover:border-[#111111] hover:text-[#111111]"
                >
                  {/* Ícone minimalista do TikTok */}
                  <svg
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.8"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    className="h-4 w-4"
                    aria-hidden="true"
                  >
                    <path d="M9 12a4 4 0 1 0 4 4V4a5 5 0 0 0 5 5" />
                  </svg>
                </a>
                <a
                  href="https://wa.me/5511999999999"
                  target="_blank"
                  rel="noreferrer"
                  aria-label="WhatsApp da ELLENGANTE"
                  className="flex h-9 w-9 items-center justify-center border border-neutral-200 text-neutral-700 transition-colors hover:border-[#111111] hover:text-[#111111]"
                >
                  <MessageCircle className="h-4 w-4" />
                </a>
              </div>
            </div>

            <div className="space-y-2.5">
              <h2 className="text-[11px] font-medium uppercase tracking-[0.16em] text-[#111111]">
                Formas de pagamento
              </h2>
              <div className="flex flex-wrap gap-1.5">
                {PAYMENT_BADGES.map((method) => (
                  <span
                    key={method}
                    className="border border-neutral-200 bg-[#FAFAFA] px-2.5 py-1 text-[10px] font-medium uppercase tracking-[0.08em] text-neutral-600"
                  >
                    {method}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </div>

        <div className="mt-12 flex flex-col items-center justify-between gap-3 border-t border-neutral-200 pt-6 text-[11px] text-neutral-500 sm:flex-row">
          <p>© {new Date().getFullYear()} ELLENGANTE. Todos os direitos reservados.</p>
          <p>São Paulo, Brasil • CNPJ 00.000.000/0001-00</p>
        </div>
      </div>
    </footer>
  );
}
