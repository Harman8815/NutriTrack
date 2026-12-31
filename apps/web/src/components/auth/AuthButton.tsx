import React from "react";
import { Loader2 } from "lucide-react";

interface AuthButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  loading?: boolean;
  loadingText?: string;
  fullWidth?: boolean;
}

export default function AuthButton({
  loading,
  loadingText,
  fullWidth,
  children,
  disabled,
  className = "",
  ...props
}: AuthButtonProps) {
  return (
    <button
      type={props.type ?? "submit"}
      disabled={disabled || loading}
      className={`inline-flex items-center justify-center gap-2 rounded-xl bg-brand-blue px-4 py-3 text-sm font-semibold text-text-inverse shadow-sm transition-all hover:bg-brand-blue-dark disabled:cursor-not-allowed disabled:opacity-60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-blue focus-visible:ring-offset-2 ${
        fullWidth ? "w-full" : ""
      } ${className}`}
      {...props}
    >
      {loading && <Loader2 size={16} className="animate-spin" aria-hidden="true" />}
      {loading ? (loadingText ?? "Working…") : children}
    </button>
  );
}
