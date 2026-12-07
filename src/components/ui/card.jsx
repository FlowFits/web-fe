import { cn } from "../../lib/utils";

const accentMap = {
  none: "",
  primary: "border-l-[3px] border-l-[#12E6DF]",
  success: "border-l-[3px] border-l-emerald-400",
  warning: "border-l-[3px] border-l-amber-400",
  danger: "border-l-[3px] border-l-red-400",
  info: "border-l-[3px] border-l-sky-400",
};

const variantMap = {
  default: "bg-[#181B1D] border border-white/[0.08]",
  elevated: "bg-[#1E2224] border border-white/[0.1] shadow-[0_12px_32px_rgba(0,0,0,0.35)]",
  glass: "bg-[#181B1D]/80 backdrop-blur-md border border-white/[0.08]",
  interactive:
    "bg-[#181B1D] border border-white/[0.08] transition-all duration-200 hover:border-[#12E6DF]/35 hover:bg-[#1C2022] hover:shadow-[0_12px_32px_rgba(0,0,0,0.35)]",
  glow:
    "bg-gradient-to-br from-[#181D1E] via-[#181B1D] to-[#131718] border border-[#12E6DF]/25 shadow-[0_0_32px_rgba(18,230,223,0.08)]",
};

export function Card({
  className,
  variant = "default",
  accent = "none",
  children,
  ...props
}) {
  return (
    <div
      className={cn(
        "rounded-2xl",
        variantMap[variant] || variantMap.default,
        accentMap[accent] || "",
        className
      )}
      {...props}
    >
      {children}
    </div>
  );
}

export function CardHeader({ className, children, ...props }) {
  return (
    <div
      className={cn("flex items-start justify-between gap-4 p-5 pb-3", className)}
      {...props}
    >
      {children}
    </div>
  );
}

export function CardTitle({ className, children, ...props }) {
  return (
    <h3
      className={cn("text-base font-bold tracking-tight text-white", className)}
      {...props}
    >
      {children}
    </h3>
  );
}

export function CardDescription({ className, children, ...props }) {
  return (
    <p className={cn("mt-1 text-sm text-zinc-400", className)} {...props}>
      {children}
    </p>
  );
}

export function CardContent({ className, children, ...props }) {
  return (
    <div className={cn("p-5 pt-2", className)} {...props}>
      {children}
    </div>
  );
}

export function CardFooter({ className, children, ...props }) {
  return (
    <div
      className={cn(
        "flex items-center justify-between gap-3 border-t border-white/[0.06] px-5 py-3.5",
        className
      )}
      {...props}
    >
      {children}
    </div>
  );
}
