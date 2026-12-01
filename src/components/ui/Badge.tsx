import type { ReactNode } from 'react';

/**
 * Selo discreto para promoções, status de pedido e avisos de estoque.
 */

export type BadgeVariant = 'discount' | 'soldOut' | 'neutral' | 'success' | 'warning';

export interface BadgeProps {
  variant?: BadgeVariant;
  className?: string;
  children: ReactNode;
}

const VARIANT_CLASSES: Record<BadgeVariant, string> = {
  discount: 'bg-[#111111] text-white',
  soldOut: 'bg-white/95 text-neutral-600 border border-neutral-300',
  neutral: 'bg-neutral-100 text-neutral-700 border border-neutral-200',
  success: 'bg-emerald-50 text-emerald-800 border border-emerald-200',
  warning: 'bg-amber-50 text-amber-800 border border-amber-200',
};

export function Badge({ variant = 'neutral', className = '', children }: BadgeProps) {
  return (
    <span
      className={[
        'inline-flex items-center px-2 py-0.5 text-[10px] font-medium uppercase tracking-[0.08em]',
        VARIANT_CLASSES[variant],
        className,
      ].join(' ')}
    >
      {children}
    </span>
  );
}
