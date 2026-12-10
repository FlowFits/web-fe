import { serverGet } from "../../../lib/server-api";
import SettingsForm from "./settings-form";

export const metadata = {
  title: "Pengaturan | FlowFits",
};

export default async function SettingsPage() {
  let initialUser = null;
  try {
    const res = await serverGet("/auth/me");
    initialUser = res?.data?.user ?? null;
  } catch {
    initialUser = null;
  }

  return (
    <div className="space-y-6">
      <div>
        <p className="text-sm font-semibold text-[#12E6DF]">
          Pengaturan akun
        </p>
        <h1 className="mt-1.5 text-2xl font-extrabold tracking-tight text-white sm:text-3xl">
          Pengaturan profil
        </h1>
        <p className="mt-1.5 max-w-2xl text-sm text-zinc-400">
          Kelola informasi profil, peran akun, dan sesi login Anda.
        </p>
      </div>

      <SettingsForm initialUser={initialUser} />
    </div>
  );
}
