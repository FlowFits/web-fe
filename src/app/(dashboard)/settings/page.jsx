import SettingsForm from "./settings-form";

export default function SettingsPage() {
  return (
    <>
      <section className="page-heading">
        <div>
          <p className="eyebrow">PENGATURAN AKUN</p>
          <h1>Pengaturan &amp; Profil</h1>
          <p>
            Kelola informasi profil, peran akun, dan sesi login Anda.
          </p>
        </div>
      </section>

      <SettingsForm />
    </>
  );
}
