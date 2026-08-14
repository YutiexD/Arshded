"use client";

import { forwardRef, useId, type InputHTMLAttributes, type ReactNode, type SelectHTMLAttributes, type TextareaHTMLAttributes } from "react";
import { AlertCircle } from "lucide-react";
import { cn } from "@/lib/utils";

const controlBase =
  "w-full rounded-lg border border-white/10 bg-black/40 px-3 py-2.5 text-sm text-white placeholder:text-zinc-600 transition-colors " +
  "focus:border-mint/70 focus:outline-none focus:ring-2 focus:ring-mint/25 disabled:cursor-not-allowed disabled:opacity-50";

const errorRing = "border-rose-500/60 focus:border-rose-500 focus:ring-rose-500/25";

function FieldShell({
  label,
  hint,
  error,
  htmlFor,
  children,
  className
}: {
  label?: ReactNode;
  hint?: ReactNode;
  error?: string;
  htmlFor: string;
  children: ReactNode;
  className?: string;
}) {
  return (
    <div className={cn("grid gap-2", className)}>
      {label ? (
        <label htmlFor={htmlFor} className="flex items-center justify-between text-sm font-medium text-zinc-300">
          <span>{label}</span>
          {hint ? <span className="text-xs font-normal text-zinc-500">{hint}</span> : null}
        </label>
      ) : null}
      {children}
      {error ? (
        <p id={`${htmlFor}-error`} role="alert" className="flex items-center gap-1.5 text-xs text-rose-400">
          <AlertCircle size={13} aria-hidden /> {error}
        </p>
      ) : null}
    </div>
  );
}

interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  label?: ReactNode;
  hint?: ReactNode;
  error?: string;
  containerClassName?: string;
}

export const Input = forwardRef<HTMLInputElement, InputProps>(function Input(
  { label, hint, error, className, containerClassName, id, ...props },
  ref
) {
  const generatedId = useId();
  const fieldId = id ?? generatedId;

  return (
    <FieldShell label={label} hint={hint} error={error} htmlFor={fieldId} className={containerClassName}>
      <input
        ref={ref}
        id={fieldId}
        aria-invalid={error ? true : undefined}
        aria-describedby={error ? `${fieldId}-error` : undefined}
        className={cn(controlBase, error && errorRing, className)}
        {...props}
      />
    </FieldShell>
  );
});

interface TextareaProps extends TextareaHTMLAttributes<HTMLTextAreaElement> {
  label?: ReactNode;
  hint?: ReactNode;
  error?: string;
  containerClassName?: string;
}

export const Textarea = forwardRef<HTMLTextAreaElement, TextareaProps>(function Textarea(
  { label, hint, error, className, containerClassName, id, ...props },
  ref
) {
  const generatedId = useId();
  const fieldId = id ?? generatedId;

  return (
    <FieldShell label={label} hint={hint} error={error} htmlFor={fieldId} className={containerClassName}>
      <textarea
        ref={ref}
        id={fieldId}
        aria-invalid={error ? true : undefined}
        aria-describedby={error ? `${fieldId}-error` : undefined}
        className={cn(controlBase, "min-h-28 resize-y leading-6", error && errorRing, className)}
        {...props}
      />
    </FieldShell>
  );
});

interface SelectProps<T extends string> extends Omit<SelectHTMLAttributes<HTMLSelectElement>, "onChange" | "value"> {
  label?: ReactNode;
  hint?: ReactNode;
  error?: string;
  value: T;
  options: readonly T[];
  onChange: (value: T) => void;
  containerClassName?: string;
}

export function Select<T extends string>({
  label,
  hint,
  error,
  value,
  options,
  onChange,
  className,
  containerClassName,
  id,
  ...props
}: SelectProps<T>) {
  const generatedId = useId();
  const fieldId = id ?? generatedId;

  return (
    <FieldShell label={label} hint={hint} error={error} htmlFor={fieldId} className={containerClassName}>
      <select
        id={fieldId}
        value={value}
        onChange={(event) => onChange(event.target.value as T)}
        aria-invalid={error ? true : undefined}
        className={cn(controlBase, "cursor-pointer appearance-none bg-panel pr-9", error && errorRing, className)}
        style={{
          backgroundImage:
            "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='16' height='16' viewBox='0 0 24 24' fill='none' stroke='%2371717a' stroke-width='2.5' stroke-linecap='round'%3E%3Cpath d='m6 9 6 6 6-6'/%3E%3C/svg%3E\")",
          backgroundRepeat: "no-repeat",
          backgroundPosition: "right 0.75rem center"
        }}
        {...props}
      >
        {options.map((option) => (
          <option key={option} value={option} className="bg-panel">
            {option}
          </option>
        ))}
      </select>
    </FieldShell>
  );
}
