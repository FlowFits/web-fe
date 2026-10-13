import Image from "next/image";
import Link from "next/link";

export function Brand({ href = "/dashboard" }) {
  return (
    <Link href={href} className="brand" aria-label="FlowFits dashboard">
      <Image src="/flowfits-mark.svg" width={34} height={34} alt="" priority />
      <span>FlowFits</span>
    </Link>
  );
}
