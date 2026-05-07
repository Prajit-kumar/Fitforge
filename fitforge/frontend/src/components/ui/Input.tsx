'use client';
import { InputHTMLAttributes, forwardRef } from 'react';
import { cn } from '@/lib/cn';

interface Props extends InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  hint?: string;
  error?: string;
}

export const Input = forwardRef<HTMLInputElement, Props>(
  ({ label, hint, error, className, ...props }, ref) => (
    <label className="block space-y-1.5">
      {label ? <span className="label">{label}</span> : null}
      <input ref={ref} className={cn('input', error && 'border-red-500/50', className)} {...props} />
      {error ? (
        <span className="text-xs text-red-400">{error}</span>
      ) : hint ? (
        <span className="text-xs text-white/40">{hint}</span>
      ) : null}
    </label>
  ),
);
Input.displayName = 'Input';
