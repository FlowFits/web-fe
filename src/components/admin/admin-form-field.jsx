"use client";

import { Label } from "../ui";

export function AdminFormField({
  label,
  htmlFor,
  required = false,
  error = "",
  hint = "",
  children,
  className = "",
}) {
  return (
    <div className={className}>
      {label && (
        <Label htmlFor={htmlFor}>
          {label}
          {required && <span className="ml-0.5 text-red-400">*</span>}
        </Label>
      )}
      {children}
      {error ? (
        <p role="alert" className="mt-1.5 text-xs font-medium text-red-400">
          {error}
        </p>
      ) : hint ? (
        <p className="mt-1 text-xs text-zinc-500">{hint}</p>
      ) : null}
    </div>
  );
}
