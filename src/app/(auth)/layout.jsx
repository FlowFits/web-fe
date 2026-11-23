
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { Brand } from "../../components/brand";

export default function AuthLayout({ children }) {
  return (
    <main className="auth-layout">
      <header className="auth-header">
        <Brand href="/" />

        <Link href="/" className="auth-back-link">
          <ArrowLeft className="icon" />
          Kembali ke Beranda
        </Link>
      </header>

      {children}

      <footer className="auth-page-footer">
        <span>
          © 2025 FlowFits Platform. All rights reserved.
        </span>
      </footer>
    </main>
  );
}
