import { forwardRef } from "react";
import { cn } from "../../lib/utils";

const baseField =
  "w-full rounded-xl border border-white/10 bg-[#131617] px-3.5 py-2.5 text-sm text-white placeholder:text-zinc-500 transition-colors focus:border-[#12E6DF]/70 focus:outline-none focus:ring-2 focus:ring-[#12E6DF]/20 disabled:cursor-not-allowed disabled:opacity-50";

export const Input = forwardRef(function Input({ className, ...props }, ref) {
  return <input ref={ref} className={cn(baseField, "h-11", className)} {...props} />;
});

export const Select = forwardRef(function Select({ className, children, ...props }, ref) {
  return (
    <select ref={ref} className={cn(baseField, "h-11 cursor-pointer", className)} {...props}>
      {children}
    </select>
  );
});

export const Textarea = forwardRef(function Textarea({ className, ...props }, ref) {
  return <textarea ref={ref} className={cn(baseField, "min-h-[100px] resize-y", className)} {...props} />;
});

export function Label({ className, children, ...props }) {
  return (
    <label
      className={cn("mb-1.5 block text-xs font-semibold uppercase tracking-wider text-zinc-400", className)}
      {...props}
    >
      {children}
    </label>
  );
}
