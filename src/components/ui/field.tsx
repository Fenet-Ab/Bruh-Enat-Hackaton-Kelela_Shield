import * as React from "react";
import { cn } from "@/lib/utils";

export const fieldClasses =
  "w-full rounded-xl border border-line-strong bg-surface px-3.5 py-2.5 text-sm text-ink " +
  "placeholder:text-subtle transition-colors focus:border-brand-500 focus:outline-none " +
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-200 disabled:opacity-60";

export const Input = React.forwardRef<
  HTMLInputElement,
  React.InputHTMLAttributes<HTMLInputElement>
>(function Input({ className, type, ...props }, ref) {
  return (
    <input
      ref={ref}
      type={type ?? "text"}
      className={cn(fieldClasses, "h-11", className)}
      {...props}
    />
  );
});

export const Textarea = React.forwardRef<
  HTMLTextAreaElement,
  React.TextareaHTMLAttributes<HTMLTextAreaElement>
>(function Textarea({ className, rows, ...props }, ref) {
  return (
    <textarea
      ref={ref}
      rows={rows ?? 5}
      className={cn(fieldClasses, "resize-y leading-relaxed", className)}
      {...props}
    />
  );
});

export const Select = React.forwardRef<
  HTMLSelectElement,
  React.SelectHTMLAttributes<HTMLSelectElement>
>(function Select({ className, children, ...props }, ref) {
  return (
    <select
      ref={ref}
      className={cn(fieldClasses, "h-11 cursor-pointer pr-8", className)}
      {...props}
    >
      {children}
    </select>
  );
});

export function Label({
  className,
  ...props
}: React.LabelHTMLAttributes<HTMLLabelElement>) {
  return (
    <label
      className={cn("block text-sm font-medium text-ink", className)}
      {...props}
    />
  );
}

export function FieldHelper({
  className,
  ...props
}: React.HTMLAttributes<HTMLParagraphElement>) {
  return <p className={cn("mt-1.5 text-xs text-subtle", className)} {...props} />;
}

export function Field({
  label,
  htmlFor,
  helper,
  children,
  className,
}: {
  label: string;
  htmlFor: string;
  helper?: React.ReactNode;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <div className={cn("space-y-2", className)}>
      <Label htmlFor={htmlFor}>{label}</Label>
      {children}
      {helper ? <FieldHelper>{helper}</FieldHelper> : null}
    </div>
  );
}
