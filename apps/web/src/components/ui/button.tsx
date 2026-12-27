import * as React from "react";
import { Loader2 } from "lucide-react";

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "default" | "destructive" | "outline" | "secondary" | "ghost" | "link";
  size?: "default" | "sm" | "lg" | "icon";
  asChild?: boolean;
  loading?: boolean;
  loadingText?: string;
}

function Button({
  className = "",
  variant = "default",
  size = "default",
  asChild = false,
  loading = false,
  loadingText,
  children,
  ...props
}: ButtonProps) {
  const base =
    "inline-flex items-center justify-center rounded-lg text-sm font-medium transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-blue focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50";

  const variants = {
    default:
      "bg-brand-blue text-text-inverse hover:bg-brand-blue-dark shadow-sm",
    destructive:
      "bg-error text-text-inverse hover:bg-error/80",
    outline:
      "border border-border bg-input text-text-deep hover:bg-section",
    secondary: "bg-section text-text-deep hover:bg-brand-blue-soft",
    ghost: "hover:bg-section hover:text-text-deep",
    link: "text-brand-blue underline-offset-4 hover:underline",
  };

  const sizes = {
    default: "h-10 px-4 py-2",
    sm: "h-9 rounded-md px-3 text-xs",
    lg: "h-11 rounded-lg px-6",
    icon: "h-10 w-10",
  };

  const classes = `${base} ${variants[variant]} ${sizes[size]} ${className}`.trim();

  if (asChild) {
    const child = React.Children.only(children as React.ReactElement);
    const childProps = child.props as { className?: string };
    return React.cloneElement(child as React.ReactElement<any>, {
      className: `${childProps.className ?? ""} ${classes}`.trim(),
      ...props,
    }) as React.ReactElement;
  }

  return (
    <button
      className={classes}
      disabled={loading}
      {...props}
    >
      {loading && <Loader2 size={16} className="animate-spin mr-2" aria-hidden="true" />}
      {loading ? (loadingText ?? "Working…") : children}
    </button>
  );
}

export { Button };
