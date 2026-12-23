"use client";

import type { SelectHTMLAttributes } from "react";

interface SelectProps extends SelectHTMLAttributes<HTMLSelectElement> {
  label?: string;
  error?: string | null;
}

export function Select({
  label,
  error,
  className = "",
  id,
  children,
  ...props
}: SelectProps) {
  return (
    <div className="space-y-1">
      {label ? (
        <label
          htmlFor={id}
          className="block text-xs font-medium text-slate-600"
        >
          {label}
        </label>
      ) : null}
      <select
        id={id}
        className={`w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 focus:border-teal-700 focus:outline-none disabled:bg-slate-50 disabled:text-slate-500 ${className}`.trim()}
        {...props}
      >
        {children}
      </select>
      {error ? <p className="text-xs text-rose-600">{error}</p> : null}
    </div>
  );
}
