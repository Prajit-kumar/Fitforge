'use client';
import { SelectHTMLAttributes, forwardRef } from 'react';
import { cn } from '@/lib/cn';

interface Props extends SelectHTMLAttributes<HTMLSelectElement> {
  label?: string;
}

export const Select = forwardRef<HTMLSelectElement, Props>(
  ({ label, className, children, ...props }, ref) => (
    <label className="block space-y-1.5">
      {label ? <span className="label">{label}</span> : null}
      <select ref={ref} className={cn('input cursor-pointer', className)} {...props}>
        {children}
      </select>
    </label>
  ),
);
Select.displayName = 'Select';
