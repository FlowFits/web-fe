"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { LogOut, Save, ShieldCheck, UserCircle } from "lucide-react";
import { toast } from "sonner";
import { api, logout, updateStoredUser, useUser } from "../../../lib/api";
import {
  Badge,
  Button,
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  Input,
  Label,
} from "../../../components/ui";

export default function SettingsForm({ initialUser = null }) {
  const router = useRouter();
  const storedUser = useUser();
  const user = storedUser || initialUser;

  const defaultName =
    user?.fullName || user?.full_name || user?.name || "";
  const defaultAvatar = user?.avatarUrl || user?.avatar_url || "";

  const [fullName, setFullName] = useState(defaultName);
  const [avatarUrl, setAvatarUrl] = useState(defaultAvatar);
  const [saving, setSaving] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);

  async function handleSave(event) {
    event.preventDefault();
    const userId = user?.id ?? user?.userId ?? user?.user_id;

    if (!userId) {
      toast.error("ID akun tidak ditemukan. Silakan login kembali.");
      return;
    }

    if (!fullName.trim()) {
      toast.error("Nama lengkap wajib diisi.");
      return;
    }

    setSaving(true);
    try {
      const response = await api(`/users/${encodeURIComponent(userId)}`, {
        method: "PUT",
        body: {
          fullName: fullName.trim(),
          avatarUrl: avatarUrl.trim() || null,
        },
      });

      const updatedUser = {
        ...user,
        ...(response?.data?.user || {}),
        fullName: fullName.trim(),
        full_name: fullName.trim(),
        avatarUrl: avatarUrl.trim() || null,
        avatar_url: avatarUrl.trim() || null,
      };

      updateStoredUser(updatedUser);
      toast.success("Profil berhasil diperbarui.");
    } catch (err) {
      toast.error(err.message || "Gagal memperbarui profil.");
    } finally {
      setSaving(false);
    }
  }

  async function handleLogout() {
    setLoggingOut(true);
    try {
      await logout();
      toast.success("Anda telah keluar dari akun.");
      router.replace("/login");
      router.refresh();
    } catch (err) {
      toast.error(err.message || "Gagal melakukan logout.");
      setLoggingOut(false);
    }
  }

  if (!user) {
    return (
      <Card className="p-8 text-center">
        <h2 className="text-base font-bold text-white">Sesi tidak ditemukan</h2>
        <p className="mt-1 text-sm text-zinc-400">
          Silakan masuk kembali untuk mengakses pengaturan profil.
        </p>
        <div className="mt-5">
          <Button onClick={() => router.replace("/login")}>Ke Halaman Masuk</Button>
        </div>
      </Card>
    );
  }

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
      <Card className="lg:col-span-2">
        <CardHeader>
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#12E6DF]/12 text-[#12E6DF]">
              <UserCircle className="h-5 w-5" aria-hidden="true" />
            </div>
            <div>
              <CardTitle>Informasi Profil</CardTitle>
              <CardDescription>
                Perbarui nama tampilan dan tautan foto profil Anda.
              </CardDescription>
            </div>
          </div>
          <Badge variant="primary">{user.role || "TRAINER"}</Badge>
        </CardHeader>

        <CardContent>
          <form onSubmit={handleSave} className="space-y-4">
            <div>
              <Label htmlFor="fullName">Nama Lengkap</Label>
              <Input
                id="fullName"
                type="text"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="Nama lengkap Anda"
                required
              />
            </div>

            <div>
              <Label htmlFor="email">Email Akun</Label>
              <Input
                id="email"
                type="email"
                value={user.email || ""}
                disabled
              />
            </div>

            <div>
              <Label htmlFor="avatarUrl">URL Foto Profil (Opsional)</Label>
              <Input
                id="avatarUrl"
                type="url"
                value={avatarUrl}
                onChange={(e) => setAvatarUrl(e.target.value)}
                placeholder="https://..."
              />
            </div>

            <div className="pt-2">
              <Button type="submit" loading={saving}>
                <Save className="h-4 w-4" aria-hidden="true" />
                <span>Simpan Perubahan</span>
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>

      <Card accent="danger" className="h-fit">
        <CardHeader>
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-red-500/12 text-red-300">
              <ShieldCheck className="h-4 w-4" aria-hidden="true" />
            </div>
            <div>
              <CardTitle>Keamanan &amp; Sesi</CardTitle>
              <CardDescription>Akhiri sesi aktif pada perangkat ini.</CardDescription>
            </div>
          </div>
        </CardHeader>

        <CardContent className="space-y-4">
          <div className="rounded-xl border border-white/[0.07] bg-[#131617] p-3.5 text-xs text-zinc-400">
            <p className="font-semibold text-zinc-200">Peran Akun</p>
            <p className="mt-1">
              {user.role === "ADMIN" ? "Administrator Studio" : "Personal Trainer"}
            </p>
          </div>

          <Button
            type="button"
            variant="danger"
            className="w-full"
            loading={loggingOut}
            onClick={handleLogout}
          >
            <LogOut className="h-4 w-4" aria-hidden="true" />
            <span>Keluar dari Akun</span>
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}
