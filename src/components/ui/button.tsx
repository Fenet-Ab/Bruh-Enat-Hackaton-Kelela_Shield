import * as React from "react";
import { cn } from "@/lib/utils";

export type ButtonVariant =
  | "primary"
  | "secondary"
  | "outline"
  | "ghost"
  | "safe"
  | "danger";

export type ButtonSize = "sm" | "md" | "lg" | "icon";

const baseClasses =
  "inline-flex items-center justify-center gap-2 rounded-full font-medium transition-colors " +
  "disabled:pointer-events-none disabled:opacity-50 select-none whitespace-nowrap";

const variantClasses: Record<ButtonVariant, string> = {
  primary:
    "bg-brand-800 text-white hover:bg-brand-700 active:bg-brand-900 shadow-soft",
  secondary:
    "bg-lavender-100 text-brand-900 hover:bg-lavender-200 active:bg-brand-100 border border-brand-100",
  outline:
    "border border-line-strong bg-surface text-brand-900 hover:bg-surface-2",
  ghost: "text-brand-800 hover:bg-brand-50",
  safe: "bg-safe-600 text-white hover:bg-safe-700 shadow-soft",
  danger:
    "border border-critical-100 bg-critical-50 text-critical-600 hover:bg-critical-100",
};

const sizeClasses: Record<ButtonSize, string> = {
  sm: "h-9 px-3.5 text-sm",
  md: "h-11 px-5 text-sm",
  lg: "h-12 px-6 text-base",
  icon: "h-10 w-10",
};

export function buttonClasses(
  variant: ButtonVariant = "primary",
  size: ButtonSize = "md",
  className?: string,
) {
  return cn(baseClasses, variantClasses[variant], sizeClasses[size], className);
}

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  fullWidth?: boolean;
}

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  function Button(
    { className, variant = "primary", size = "md", fullWidth, type, ...props },
    ref,
  ) {
    return (
      <button
        ref={ref}
        type={type ?? "button"}
        className={cn(
          buttonClasses(variant, size),
          fullWidth && "w-full",
          className,
        )}
        {...props}
      />
    );
  },
);
