"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Loader2, LogOut, Save, ShieldCheck, Trash2, UserCircle } from "lucide-react";
import { toast } from "sonner";
import {
  api,
  logout,
  removeAvatar,
  updateStoredUser,
  uploadAvatar,
  useUser,
} from "../../../lib/api";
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

const ALLOWED_AVATAR_TYPES = ["image/jpeg", "image/png", "image/webp"];
const MAX_AVATAR_BYTES = 2 * 1024 * 1024;

export default function SettingsForm({ initialUser = null }) {
  const router = useRouter();
  const storedUser = useUser();
  const user = storedUser || initialUser;

  const defaultName =
    user?.fullName || user?.full_name || user?.name || "";
  const defaultAvatar = user?.avatarUrl || user?.avatar_url || "";
  const userId = user?.id ?? user?.userId ?? user?.user_id;

  const [fullName, setFullName] = useState(defaultName);
  const [avatarPreview, setAvatarPreview] = useState(defaultAvatar);
  const [failedAvatarUrl, setFailedAvatarUrl] = useState("");
  const [uploading, setUploading] = useState(false);
  const [removing, setRemoving] = useState(false);
  const [saving, setSaving] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);
  const showAvatar = avatarPreview && failedAvatarUrl !== avatarPreview;
  const avatarBusy = uploading || removing;

  async function handleAvatarChange(event) {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;

    if (!userId) {
      toast.error("ID akun tidak ditemukan. Silakan login kembali.");
      return;
    }

    if (!ALLOWED_AVATAR_TYPES.includes(file.type)) {
      toast.error("Format foto harus JPG, PNG, atau WebP.");
      return;
    }

    if (file.size > MAX_AVATAR_BYTES) {
      toast.error("Ukuran foto maksimal 2 MB.");
      return;
    }

    setUploading(true);
    try {
      const response = await uploadAvatar(userId, file);
      const updatedUser = { ...user, ...(response?.data?.user || {}) };
      updateStoredUser(updatedUser);
      setAvatarPreview(updatedUser.avatar_url || updatedUser.avatarUrl || "");
      setFailedAvatarUrl("");
      toast.success("Foto profil berhasil diperbarui.");
    } catch (err) {
      toast.error(err.message || "Gagal mengunggah foto profil.");
    } finally {
      setUploading(false);
    }
  }

  async function handleRemoveAvatar() {
    if (!userId) {
      toast.error("ID akun tidak ditemukan. Silakan login kembali.");
      return;
    }

    setRemoving(true);
    try {
      const response = await removeAvatar(userId);
      const updatedUser = {
        ...user,
        ...(response?.data?.user || {}),
        avatarUrl: null,
        avatar_url: null,
      };
      updateStoredUser(updatedUser);
      setAvatarPreview("");
      setFailedAvatarUrl("");
      toast.success("Foto profil berhasil dihapus.");
    } catch (err) {
      toast.error(err.message || "Gagal menghapus foto profil.");
    } finally {
      setRemoving(false);
    }
  }

  async function handleSave(event) {
    event.preventDefault();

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
        },
      });

      const updatedUser = {
        ...user,
        ...(response?.data?.user || {}),
        fullName: fullName.trim(),
        full_name: fullName.trim(),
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
          <Button onClick={() => router.replace("/login")}>Ke halaman masuk</Button>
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
              <CardTitle>Informasi profil</CardTitle>
              <CardDescription>
                Perbarui nama tampilan dan foto profil Anda.
              </CardDescription>
            </div>
          </div>
          <Badge variant="primary">{user.role || "TRAINER"}</Badge>
        </CardHeader>

        <CardContent>
          <form onSubmit={handleSave} className="space-y-4">
            <div>
              <Label htmlFor="fullName">Nama lengkap</Label>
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
              <Label htmlFor="email">Email akun</Label>
              <Input
                id="email"
                type="email"
                value={user.email || ""}
                disabled
              />
            </div>

            <div>
              <Label htmlFor="avatar">Foto profil</Label>
              <div className="mt-1.5 flex items-center gap-3">
                <div className="relative h-14 w-14 shrink-0">
                  {showAvatar ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={avatarPreview}
                      alt="Foto profil"
                      width={56}
                      height={56}
                      onError={() => setFailedAvatarUrl(avatarPreview)}
                      className="h-14 w-14 rounded-full border border-white/10 object-cover"
                    />
                  ) : (
                    <div className="flex h-14 w-14 items-center justify-center rounded-full border border-white/10 bg-white/[0.04] text-zinc-500">
                      <UserCircle className="h-7 w-7" aria-hidden="true" />
                    </div>
                  )}
                  {uploading && (
                    <span className="absolute inset-0 flex items-center justify-center rounded-full bg-black/60">
                      <Loader2
                        className="h-5 w-5 animate-spin text-[#12E6DF]"
                        aria-hidden="true"
                      />
                    </span>
                  )}
                </div>
                <div className="min-w-0 flex-1">
                  <Input
                    id="avatar"
                    type="file"
                    accept={ALLOWED_AVATAR_TYPES.join(",")}
                    onChange={handleAvatarChange}
                    disabled={avatarBusy}
                    className="cursor-pointer text-xs file:mr-3 file:rounded-lg file:border-0 file:bg-[#12E6DF] file:px-3 file:py-1.5 file:text-xs file:font-semibold file:text-[#0A1011]"
                  />
                  <p
                    role="status"
                    aria-live="polite"
                    className="mt-1 text-xs text-zinc-400"
                  >
                    {uploading
                      ? "Mengunggah foto..."
                      : removing
                        ? "Menghapus foto..."
                        : "JPG, PNG, atau WebP, maksimal 2 MB. Foto langsung tersimpan setelah dipilih."}
                  </p>
                  {avatarPreview && (
                    <Button
                      type="button"
                      variant="danger"
                      size="sm"
                      loading={removing}
                      disabled={avatarBusy}
                      onClick={handleRemoveAvatar}
                      className="mt-2"
                    >
                      <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Hapus foto</span>
                    </Button>
                  )}
                </div>
              </div>
            </div>

            <div className="pt-2">
              <Button
                type="submit"
                loading={saving}
                disabled={avatarBusy}
              >
                <Save className="h-4 w-4" aria-hidden="true" />
                <span>Simpan perubahan</span>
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
              <CardTitle>Keamanan dan sesi</CardTitle>
              <CardDescription>Akhiri sesi aktif pada perangkat ini.</CardDescription>
            </div>
          </div>
        </CardHeader>

        <CardContent className="space-y-4">
          <div className="rounded-xl border border-white/[0.07] bg-[#131617] p-3.5 text-xs text-zinc-400">
            <p className="font-semibold text-zinc-200">Peran akun</p>
            <p className="mt-1">
              {user.role === "ADMIN" ? "Administrator studio" : "Personal trainer"}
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
            <span>Keluar dari akun</span>
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}
