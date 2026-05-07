'use client';
import { ButtonHTMLAttributes, forwardRef } from 'react';
import { cn } from '@/lib/cn';

export type ButtonVariant = 'primary' | 'ghost' | 'danger';

interface Props extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  loading?: boolean;
}

export const Button = forwardRef<HTMLButtonElement, Props>(
  ({ variant = 'primary', loading, className, children, disabled, ...props }, ref) => {
    const cls =
      variant === 'primary'
        ? 'btn-primary'
        : variant === 'ghost'
          ? 'btn-ghost'
          : 'btn-danger';
    return (
      <button
        ref={ref}
        disabled={disabled || loading}
        className={cn(cls, className)}
        {...props}
      >
        {loading ? (
          <span className="h-4 w-4 rounded-full border-2 border-white/30 border-t-white animate-spin" />
        ) : null}
        {children}
      </button>
    );
  },
);
Button.displayName = 'Button';
