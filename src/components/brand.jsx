import Image from "next/image";
import Link from "next/link";

export function Brand({ href = "/dashboard" }) {
  return (
    <Link
      href={href}
      className="flex items-center gap-2.5"
      aria-label="FlowFits"
    >
      <Image
        src="/flowfits-logo.png"
        width={38}
        height={38}
        alt="FlowFits"
        className="rounded-xl"
        priority
      />
      <span className="text-lg font-bold text-white">FlowFits</span>
    </Link>
  );
}
