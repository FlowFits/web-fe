"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { DashboardShell } from "../../components/dashboard-shell";
import { useToken } from "../../lib/api";

export default function DashboardLayout({ children }) {
  const router = useRouter();
  const token = useToken();

  useEffect(() => {
    if (!token) {
      router.replace("/login");
    }
  }, [token, router]);

  if (!token) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <p className="text-sm text-gray-400">Memuat...</p>
      </div>
    );
  }

  return <DashboardShell>{children}</DashboardShell>;
}
