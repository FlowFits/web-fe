import EmptyState from "../../../components/empty-state";

const metrics = [
  { label: "Total Clients", value: "24", note: "Active clients" },
  { label: "Compliance Rate", value: "82.4%", note: "Overall rate" },
  { label: "Needs Attention", value: "4", note: "Require review" },
  { label: "Draft Plans", value: "3", note: "Awaiting approval" },
];

const clients = [
  ["Bima Sakti", "4/5 sessions", "82%", "Active"],
  ["Tren Rukmana", "3/5 sessions", "64%", "Review"],
  ["Laras Maharani", "5/5 sessions", "96%", "Active"],
];

export default function DashboardPage() {
  return (
    <div>
      <div className="mb-6">
        <p className="text-sm text-[#12e6df]">OVERVIEW</p>
        <h2
          className="mt-2 font-bold"
          style={{ fontSize: "var(--ff-heading-size)" }}
        >
          Client Overview & Compliance Monitoring
        </h2>
        <p className="mt-2 text-sm leading-6 text-gray-400">
          Monitor client activity, workout compliance, and AI-generated
          plan status in one place.
        </p>
      </div>

      <div className="metric-grid">
        {metrics.map((metric) => (
          <article
            key={metric.label}
            className="min-w-0 rounded-xl border border-white/10 bg-[var(--ff-surface)] p-4"
          >
            <p className="text-sm text-gray-400">{metric.label}</p>
            <p className="my-3 text-3xl font-bold text-white">
              {metric.value}
            </p>
            <p className="text-xs text-[#12e6df]">{metric.note}</p>
          </article>
        ))}
      </div>

      <section className="mt-6 rounded-xl border border-white/10 bg-[#1b2020] p-4 md:p-6">
        <h2 className="text-lg font-bold">Client Compliance</h2>
        <p className="mt-1 text-sm text-gray-400">
          Client list and their current progress.
        </p>

        <div className="table-wrapper mt-5">
          <table>
            <thead>
              <tr className="border-b border-white/10 text-left text-sm text-gray-400">
                <th className="p-3">Client</th>
                <th className="p-3">Workout</th>
                <th className="p-3">Compliance</th>
                <th className="p-3">Plan Status</th>
              </tr>
            </thead>
            <tbody>
              {clients.map((client) => (
                <tr
                  key={client[0]}
                  className="border-b border-white/5 text-sm last:border-0"
                >
                  {client.map((value, index) => (
                    <td
                      key={index}
                      className={`p-3 ${
                        index === 2
                          ? "font-semibold text-[#12e6df]"
                          : "text-gray-300"
                      }`}
                    >
                      {value}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section className="mt-6 rounded-xl border border-white/10 bg-[#1b2020] p-4">
        <h2 className="text-lg font-bold">AI Plan Drafts</h2>
        <EmptyState
          title="Belum Ada Draf Program AI"
          description="Draf program AI akan muncul di sini."
        />
      </section>

      <section className="mt-6 rounded-xl border border-white/10 bg-[#1b2020] p-4">
        <h2 className="text-lg font-bold">Workout Logs</h2>
        <EmptyState
          title="Log Latihan Tidak Ditemukan"
          description="Log latihan klien akan muncul di sini setelah tersedia."
        />
      </section>
    </div>
  );
}
