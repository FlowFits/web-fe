"use client";
import { useEffect } from "react";

export default function GlobalError({ reset }: { reset: () => void }) {
  useEffect(() => { console.error("FlowFits page failed to render"); }, []);
  return <main className="state-page"><section className="state-card"><p className="eyebrow">TERJADI KENDALA</p><h1>Halaman tidak dapat dimuat.</h1><p>Coba muat ulang halaman ini beberapa saat lagi.</p><button className="button button-primary" onClick={reset} style={{ marginTop: "1.5rem" }}>Coba lagi</button></section></main>;
}
