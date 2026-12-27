"use client";

import React from "react";
import { Eye, EyeOff } from "lucide-react";

interface AuthFieldProps {
  id: string;
  label: string;
  type?: string;
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  autoComplete?: string;
  required?: boolean;
  error?: string;
  icon?: React.ReactNode;
  passwordToggle?: boolean;
  showPassword?: boolean;
  onTogglePassword?: () => void;
  hint?: string;
  disabled?: boolean;
  minLength?: number;
}

export default function AuthField({
  id,
  label,
  type = "text",
  value,
  onChange,
  placeholder,
  autoComplete,
  required,
  error,
  icon,
  passwordToggle,
  showPassword,
  onTogglePassword,
  hint,
  disabled,
  minLength,
}: AuthFieldProps) {
  const inputType = passwordToggle && showPassword ? "text" : type;

  return (
    <div>
      <div className="flex items-baseline justify-between">
        <label htmlFor={id} className="text-sm font-medium text-text-deep">
          {label}
          {required && <span className="ml-1 text-error">*</span>}
        </label>
        {hint && !error && (
          <span className="text-xs text-text-muted">{hint}</span>
        )}
      </div>

      <div className="relative mt-1.5">
        {icon && (
          <span className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-text-muted">
            {icon}
          </span>
        )}
        <input
          id={id}
          type={inputType}
          required={required}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          autoComplete={autoComplete}
          disabled={disabled}
          aria-invalid={!!error}
          aria-describedby={error ? `${id}-error` : undefined}
          minLength={minLength}
          className={`w-full rounded-xl border bg-input py-3 pl-11 pr-4 text-sm text-text-deep outline-none transition-colors placeholder:text-text-light disabled:cursor-not-allowed disabled:opacity-60 ${
            passwordToggle ? "pr-14" : ""
          } ${
            error
              ? "border-error focus:border-error focus:ring-2 focus:ring-error/20"
              : "border-border focus:border-brand-blue focus:ring-2 focus:ring-brand-blue/20"
          }`}
        />
        {passwordToggle && (
          <button
            type="button"
            onClick={onTogglePassword}
            aria-label={showPassword ? "Hide password" : "Show password"}
            className="absolute right-3.5 top-1/2 -translate-y-1/2 rounded-md p-1 text-text-muted transition-colors hover:text-text-deep focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-blue"
          >
            {showPassword ? <EyeOff size={17} /> : <Eye size={17} />}
          </button>
        )}
      </div>

      {error && (
        <p id={`${id}-error`} role="alert" className="mt-1.5 text-xs font-medium text-error">
          {error}
        </p>
      )}
    </div>
  );
}
