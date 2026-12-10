"use client";

import { forwardRef } from "react";
import { cva } from "class-variance-authority";
import { Loader2 } from "lucide-react";
import { cn } from "../../lib/utils";

const buttonVariants = cva(
  "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-lg font-semibold transition-colors duration-150 disabled:pointer-events-none disabled:opacity-50 cursor-pointer select-none",
  {
    variants: {
      variant: {
        primary:
          "bg-[#12E6DF] text-[#0A1011] hover:bg-[#52EFEA]",
        secondary:
          "bg-[#202324] text-white border border-white/10 hover:bg-[#2A2E30] hover:border-white/20",
        outline:
          "bg-transparent text-white border border-white/15 hover:bg-white/5 hover:border-[#12E6DF]/50 hover:text-[#12E6DF]",
        ghost:
          "bg-transparent text-zinc-300 hover:bg-white/6 hover:text-white",
        danger:
          "bg-red-500/15 text-red-300 border border-red-500/30 hover:bg-red-500/25 hover:border-red-400/50",
        success:
          "bg-emerald-500/15 text-emerald-300 border border-emerald-500/30 hover:bg-emerald-500/25 hover:border-emerald-400/50",
      },
      size: {
        sm: "h-9 px-3.5 text-xs",
        md: "h-10 px-4 text-sm",
        lg: "h-12 px-6 text-sm",
        icon: "h-10 w-10 p-0",
      },
    },
    defaultVariants: {
      variant: "primary",
      size: "md",
    },
  }
);

export const Button = forwardRef(function Button(
  { className, variant, size, loading = false, disabled, children, ...props },
  ref
) {
  return (
    <button
      ref={ref}
      disabled={disabled || loading}
      className={cn(buttonVariants({ variant, size }), className)}
      {...props}
    >
      {loading && <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />}
      {children}
    </button>
  );
});

export { buttonVariants };
