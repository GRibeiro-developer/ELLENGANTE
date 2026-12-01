import { useState } from 'react';
import type { FormEvent } from 'react';
import { Link, useParams } from 'react-router-dom';
import { CheckCircle2, Mail, MessageCircle } from 'lucide-react';
import { Button } from '../components/ui/Button';
import { Input } from '../components/ui/Input';

/**
 * Páginas Institucionais da ELLENGANTE (`/institucional/:topic`).
 * Centraliza: Contato, Envio e Devoluções, Política da Loja e Métodos de pagamento.
 */

type InstitutionalTopic =
  | 'contato'
  | 'envio-e-devolucoes'
  | 'politica-da-loja'
  | 'metodos-de-pagamento';

interface TopicContent {
  slug: InstitutionalTopic;
  title: string;
  subtitle: string;
  sections: Array<{ heading: string; paragraphs: string[] }>;
}

const TOPICS: Record<InstitutionalTopic, TopicContent> = {
  contato: {
    slug: 'contato',
    title: 'Contato',
    subtitle: 'Nosso time de atendimento está disponível para auxiliar com medidas, pedidos e trocas.',
    sections: [
      {
        heading: 'Canais Oficiais ELLENGANTE',
        paragraphs: [
          'E-mail de atendimento: contato@ellengante.com.br (resposta em até 1 dia útil).',
          'Horário de funcionamento: segunda a sexta-feira, das 9h às 18h (exceto feriados nacionais).',
          'Acompanhe lançamentos e bastidores do ateliê em @ellengante no Instagram e TikTok.',
        ],
      },
    ],
  },
  'envio-e-devolucoes': {
    slug: 'envio-e-devolucoes',
    title: 'Envio e Devoluções',
    subtitle: 'Transparência em cada etapa, da preparação no ateliê à entrega na sua casa.',
    sections: [
      {
        heading: 'Prazos e Frete',
        paragraphs: [
          'Todos os pedidos são conferidos e postados em até 2 dias úteis após a confirmação do pagamento. Assim que o pacote é despachado, o código de rastreio é enviado para o seu e-mail.',
          'Pedidos a partir de R$ 350,00 contam com frete grátis para todo o Brasil. Para valores inferiores, o frete fixo padrão é de R$ 24,90.',
        ],
      },
      {
        heading: 'Trocas e Devoluções',
        paragraphs: [
          'A primeira troca é gratuita e pode ser solicitada em até 30 dias corridos após o recebimento, desde que a peça esteja sem sinais de uso e com a etiqueta original fixada.',
          'Para devolução por arrependimento, garantimos estorno integral em até 7 dias corridos conforme o Código de Defesa do Consumidor. Basta escrever para contato@ellengante.com.br informando o código do pedido.',
        ],
      },
    ],
  },
  'politica-da-loja': {
    slug: 'politica-da-loja',
    title: 'Política da Loja',
    subtitle: 'Compromisso com qualidade têxtil, privacidade dos clientes e transparência.',
    sections: [
      {
        heading: 'Disponibilidade e Produção',
        paragraphs: [
          'As peças ELLENGANTE são produzidas em tiragens controladas para minimizar desperdícios têxteis. Por isso, o estoque é gerenciado individualmente por modelo, cor e tamanho.',
          'A reserva de estoque ocorre exclusivamente no momento da finalização do pedido. Itens deixados na sacola podem sofrer alteração de disponibilidade até a conclusão da compra.',
        ],
      },
      {
        heading: 'Privacidade e Proteção de Dados',
        paragraphs: [
          'Seus dados cadastrais e de endereço são utilizados estritamente para faturamento, entrega e comunicação sobre seus pedidos, em conformidade com a LGPD (Lei Geral de Proteção de Dados).',
        ],
      },
    ],
  },
  'metodos-de-pagamento': {
    slug: 'metodos-de-pagamento',
    title: 'Métodos de pagamento',
    subtitle: 'Opções práticas e seguras para finalizar suas compras na ELLENGANTE.',
    sections: [
      {
        heading: 'Pix',
        paragraphs: [
          'Aprovação imediata por meio de código copia e cola gerado ao finalizar o pedido. O pedido fica reservado por 30 minutos aguardando a compensação.',
        ],
      },
      {
        heading: 'Cartão de Crédito',
        paragraphs: [
          'Aceitamos as principais bandeiras (Visa, Mastercard, Elo e Amex) com parcelamento em até 6x sem juros.',
        ],
      },
      {
        heading: 'Boleto Bancário',
        paragraphs: [
          'Pagamento à vista com vencimento em até 2 dias úteis. A compensação bancária ocorre em até 48 horas úteis após o pagamento.',
        ],
      },
    ],
  },
};

const TOPIC_LIST = Object.values(TOPICS);

export function InstitutionalPage() {
  const { topic } = useParams<{ topic: string }>();
  const currentKey: InstitutionalTopic =
    topic && topic in TOPICS ? (topic as InstitutionalTopic) : 'politica-da-loja';
  const current = TOPICS[currentKey];

  const [contactName, setContactName] = useState('');
  const [contactEmail, setContactEmail] = useState('');
  const [contactMessage, setContactMessage] = useState('');
  const [sent, setSent] = useState(false);

  function handleContactSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!contactName.trim() || !contactEmail.trim() || !contactMessage.trim()) return;
    setSent(true);
    setContactName('');
    setContactEmail('');
    setContactMessage('');
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
        {/* Menu Lateral */}
        <aside className="lg:col-span-3">
          <p className="mb-3 text-[11px] font-medium uppercase tracking-[0.18em] text-neutral-400">
            Institucional
          </p>
          <nav className="flex flex-col border-t border-neutral-200">
            {TOPIC_LIST.map((item) => {
              const isActive = item.slug === current.slug;
              return (
                <Link
                  key={item.slug}
                  to={`/institucional/${item.slug}`}
                  className={[
                    'border-b border-neutral-200 py-3 text-xs uppercase tracking-[0.12em] transition-colors',
                    isActive
                      ? 'font-medium text-[#111111]'
                      : 'text-neutral-500 hover:text-[#111111]',
                  ].join(' ')}
                >
                  {item.title}
                </Link>
              );
            })}
          </nav>
        </aside>

        {/* Conteúdo Editorial */}
        <article className="space-y-8 border border-neutral-200 bg-white p-6 sm:p-10 lg:col-span-9">
          <header className="space-y-2 border-b border-neutral-200 pb-6">
            <p className="text-[11px] uppercase tracking-[0.2em] text-neutral-400">ELLENGANTE</p>
            <h1 className="text-2xl font-normal text-[#111111]">{current.title}</h1>
            <p className="text-sm text-neutral-500">{current.subtitle}</p>
          </header>

          <div className="space-y-6">
            {current.sections.map((section) => (
              <section key={section.heading} className="space-y-2.5">
                <h2 className="text-xs font-medium uppercase tracking-[0.14em] text-[#111111]">
                  {section.heading}
                </h2>
                {section.paragraphs.map((paragraph, idx) => (
                  <p key={idx} className="text-sm leading-relaxed text-neutral-600">
                    {paragraph}
                  </p>
                ))}
              </section>
            ))}
          </div>

          {current.slug === 'contato' && (
            <div className="space-y-5 border-t border-neutral-200 pt-6">
              <div className="flex flex-wrap gap-4 text-xs">
                <a
                  href="mailto:contato@ellengante.com.br"
                  className="inline-flex items-center gap-2 border border-neutral-200 px-4 py-2.5 text-[#111111] hover:border-[#111111]"
                >
                  <Mail className="h-4 w-4" />
                  contato@ellengante.com.br
                </a>
                <a
                  href="https://wa.me/5511999999999"
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-2 border border-neutral-200 px-4 py-2.5 text-[#111111] hover:border-[#111111]"
                >
                  <MessageCircle className="h-4 w-4" />
                  WhatsApp ELLENGANTE
                </a>
              </div>

              {sent ? (
                <div className="flex items-center gap-2.5 border border-emerald-200 bg-emerald-50 p-4 text-xs text-emerald-800">
                  <CheckCircle2 className="h-4 w-4 shrink-0" />
                  Mensagem enviada com sucesso! Nossa equipe responderá em breve.
                </div>
              ) : (
                <form onSubmit={handleContactSubmit} className="space-y-4">
                  <h3 className="text-xs font-medium uppercase tracking-[0.14em] text-[#111111]">
                    Envie uma mensagem
                  </h3>
                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <Input
                      label="Seu nome"
                      required
                      value={contactName}
                      onChange={(e) => setContactName(e.target.value)}
                      placeholder="Nome completo"
                    />
                    <Input
                      label="Seu e-mail"
                      type="email"
                      required
                      value={contactEmail}
                      onChange={(e) => setContactEmail(e.target.value)}
                      placeholder="voce@exemplo.com.br"
                    />
                  </div>
                  <div className="flex flex-col gap-1.5">
                    <label
                      htmlFor="contact-message"
                      className="text-[11px] font-medium uppercase tracking-[0.12em] text-neutral-700"
                    >
                      Mensagem *
                    </label>
                    <textarea
                      id="contact-message"
                      rows={4}
                      required
                      value={contactMessage}
                      onChange={(e) => setContactMessage(e.target.value)}
                      placeholder="Como podemos ajudar?"
                      className="w-full border border-neutral-300 bg-white p-3 text-sm text-[#111111] focus:border-[#111111] focus:outline-none"
                    />
                  </div>
                  <Button type="submit" size="md">
                    Enviar mensagem
                  </Button>
                </form>
              )}
            </div>
          )}
        </article>
      </div>
    </div>
  );
}
