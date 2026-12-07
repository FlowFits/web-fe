import { cva } from "class-variance-authority";
import { cn } from "../../lib/utils";

const badgeVariants = cva(
  "inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-semibold tracking-wide border transition-colors",
  {
    variants: {
      variant: {
        primary: "bg-[#12E6DF]/12 text-[#12E6DF] border-[#12E6DF]/25",
        success: "bg-emerald-500/12 text-emerald-300 border-emerald-500/25",
        warning: "bg-amber-500/12 text-amber-300 border-amber-500/25",
        danger: "bg-red-500/12 text-red-300 border-red-500/25",
        info: "bg-sky-500/12 text-sky-300 border-sky-500/25",
        neutral: "bg-white/[0.06] text-zinc-300 border-white/10",
      },
    },
    defaultVariants: {
      variant: "neutral",
    },
  }
);

const dotColors = {
  primary: "bg-[#12E6DF]",
  success: "bg-emerald-400",
  warning: "bg-amber-400",
  danger: "bg-red-400",
  info: "bg-sky-400",
  neutral: "bg-zinc-400",
};

export function Badge({
  className,
  variant = "neutral",
  dot = false,
  children,
  ...props
}) {
  return (
    <span className={cn(badgeVariants({ variant }), className)} {...props}>
      {dot && (
        <span
          className={cn("h-1.5 w-1.5 rounded-full", dotColors[variant] || dotColors.neutral)}
          aria-hidden="true"
        />
      )}
      {children}
    </span>
  );
}
