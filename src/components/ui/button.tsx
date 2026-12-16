import { forwardRef, type ButtonHTMLAttributes } from "react";
import { Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";

export type ButtonVariant = "primary" | "secondary" | "outline" | "ghost" | "light" | "danger" | "link";
export type ButtonSize = "sm" | "md" | "lg";

const base =
  "inline-flex items-center justify-center gap-2 font-semibold tracking-tight transition-colors duration-200 ease-(--ease-out-soft) disabled:pointer-events-none disabled:opacity-55 select-none";

const variants: Record<ButtonVariant, string> = {
  primary: "bg-forest-800 text-fibre-50 hover:bg-forest-700 active:bg-forest-900",
  secondary: "bg-fibre-400 text-ink-950 hover:bg-fibre-300",
  outline: "border border-ink-900/25 text-ink-900 hover:border-ink-900 hover:bg-ink-900/[0.03]",
  ghost: "text-ink-700 hover:bg-ink-900/5 hover:text-ink-950",
  light: "bg-fibre-50 text-forest-900 hover:bg-white",
  danger: "bg-danger-700 text-white hover:bg-danger-700/90",
  link: "text-forest-700 underline decoration-fibre-400 underline-offset-4 hover:decoration-forest-700 px-0! h-auto!",
};

const sizes: Record<ButtonSize, string> = {
  sm: "h-9 px-3.5 text-sm rounded-sm",
  md: "h-11 px-5 text-[0.9375rem] rounded-sm",
  lg: "h-13 px-7 text-base rounded-sm",
};

export function buttonClasses(variant: ButtonVariant = "primary", size: ButtonSize = "md", className?: string) {
  return cn(base, variants[variant], sizes[size], className);
}

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  loading?: boolean;
}

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(function Button(
  { variant = "primary", size = "md", loading = false, className, children, disabled, type = "button", ...props },
  ref,
) {
  return (
    <button
      ref={ref}
      type={type}
      className={buttonClasses(variant, size, className)}
      disabled={disabled || loading}
      aria-busy={loading || undefined}
      {...props}
    >
      {loading ? <Loader2 className="size-4 animate-spin" aria-hidden="true" /> : null}
      {children}
    </button>
  );
});
