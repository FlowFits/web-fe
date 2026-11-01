import SettingsForm from "./settings-form";

export default function SettingsPage() {
  return (
    <>
      <section className="page-heading">
        <div>
          <p className="eyebrow">ACCOUNT SETTINGS</p>
          <h1>Settings &amp; Profile</h1>
          <p>
            Manage your profile information and account session.
          </p>
        </div>
      </section>

      <SettingsForm />
    </>
  );
}