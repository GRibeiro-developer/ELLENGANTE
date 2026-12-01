import { forwardRef, useId } from 'react';
import type { InputHTMLAttributes } from 'react';

/**
 * Campo de entrada padronizado com rótulo, texto auxiliar e mensagem de erro.
 */

export interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
  helperText?: string;
}

export const Input = forwardRef<HTMLInputElement, InputProps>(function Input(
  { label, error, helperText, className = '', id, ...rest },
  ref,
) {
  const generatedId = useId();
  const inputId = id ?? generatedId;

  return (
    <div className="flex flex-col gap-1.5">
      {label && (
        <label
          htmlFor={inputId}
          className="text-[11px] font-medium uppercase tracking-[0.12em] text-neutral-700"
        >
          {label}
          {rest.required && <span className="ml-0.5 text-neutral-400">*</span>}
        </label>
      )}
      <input
        ref={ref}
        id={inputId}
        aria-invalid={Boolean(error)}
        className={[
          'h-11 w-full bg-white px-3.5 text-sm text-[#111111] placeholder:text-neutral-400',
          'border transition-colors duration-150 focus:outline-none',
          error
            ? 'border-red-600 focus:border-red-700'
            : 'border-neutral-300 focus:border-[#111111]',
          'disabled:bg-neutral-100 disabled:text-neutral-500 disabled:cursor-not-allowed',
          className,
        ].join(' ')}
        {...rest}
      />
      {error && <p className="text-xs text-red-600">{error}</p>}
      {!error && helperText && <p className="text-xs text-neutral-500">{helperText}</p>}
    </div>
  );
});
