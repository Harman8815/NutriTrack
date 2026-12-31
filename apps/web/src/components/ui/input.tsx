import * as React from "react";

export type InputProps = React.InputHTMLAttributes<HTMLInputElement>;

export function Input({ className = "", ...props }: InputProps) {
  return (
    <input
      className={`w-full rounded-xl border border-border bg-input px-3 py-2 text-sm text-text-deep placeholder:text-text-light outline-none transition-colors focus:border-brand-blue focus:ring-2 focus:ring-brand-blue/20 disabled:cursor-not-allowed disabled:opacity-50 ${className}`}
      {...props}
    />
  );
}

export function NumberInput({ className = "", ...props }: InputProps) {
  return (
    <input
      inputMode="decimal"
      className={`w-full rounded-xl border border-border bg-input px-3 py-2 text-sm tabular-nums text-text-deep placeholder:text-text-light outline-none transition-colors focus:border-brand-blue focus:ring-2 focus:ring-brand-blue/20 disabled:cursor-not-allowed disabled:opacity-50 [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none ${className}`}
      {...props}
    />
  );
}

interface FieldProps extends InputProps {
  label?: string;
  helperText?: string;
  error?: string;
}

export function Field({
  label,
  helperText,
  error,
  className = "",
  id,
  ...props
}: FieldProps) {
  const generatedId = React.useId();
  const autoId = id ?? generatedId;
  return (
    <div className="space-y-1.5">
      {label && (
        <label
          htmlFor={autoId}
          className="block text-sm font-medium text-text-deep"
        >
          {label}
        </label>
      )}
      <Input id={autoId} className={className} {...props} />
      {error ? (
        <p className="text-xs text-error">{error}</p>
      ) : helperText ? (
        <p className="text-xs text-text-muted">{helperText}</p>
      ) : null}
    </div>
  );
}
