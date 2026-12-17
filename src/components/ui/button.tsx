import { forwardRef, type ButtonHTMLAttributes } from "react";
import { Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";

export type ButtonVariant = "primary" | "secondary" | "outline" | "ghost" | "light" | "accent" | "danger" | "link";
export type ButtonSize = "sm" | "md" | "lg";

/**
 * Pill buttons from the design system ("Button" component in Figma):
 * Primary (forest), Secondary (outline), On Dark (cream, for forest sections)
 * and Accent (sprout). Label/M · 15 Inter Medium.
 */
const base =
  "inline-flex items-center justify-center gap-2 rounded-full font-medium transition-colors duration-200 ease-(--ease-out-soft) disabled:pointer-events-none disabled:opacity-55 select-none";

const variants: Record<ButtonVariant, string> = {
  primary: "bg-forest-900 text-cream hover:bg-forest-800 active:bg-forest-950",
  secondary: "bg-fibre-100 text-forest-900 hover:bg-fibre-200",
  outline: "border border-forest-900 text-forest-900 hover:bg-forest-900 hover:text-cream",
  ghost: "text-ink-600 hover:bg-forest-900/5 hover:text-forest-900",
  light: "bg-cream text-forest-900 hover:bg-[#ece0ad]",
  accent: "bg-sprout text-forest-900 hover:bg-sprout-600",
  danger: "bg-danger-700 text-white hover:bg-danger-700/90",
  link: "text-forest-900 underline decoration-sprout decoration-2 underline-offset-4 hover:decoration-forest-900 px-0! h-auto! rounded-none",
};

const sizes: Record<ButtonSize, string> = {
  sm: "h-9 px-4 text-sm",
  md: "h-[52px] px-6 text-[0.9375rem]",
  lg: "h-14 px-6 text-[0.9375rem]",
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
