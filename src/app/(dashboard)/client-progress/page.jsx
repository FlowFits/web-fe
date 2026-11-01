import { redirect } from "next/navigation";
import { serverGet } from "../../../lib/server-api";
import { TrendingUp, Footprints, CalendarDays, Weight } from "lucide-react";

function formatNumber(value, decimals = 0) {
  return Number(value ?? 0).toLocaleString("id-ID", {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  });
}

function formatDate(value) {
  if (!value) return "-";

  const raw =
    value instanceof Date
      ? value.toISOString().slice(0, 10)
      : String(value).slice(0, 10);

  const date = new Date(`${raw}T00:00:00`);

  if (Number.isNaN(date.getTime())) return raw;

  return date.toLocaleDateString("id-ID", {
    day: "2-digit",
    month: "short",
  });
}

function normalizeHistory(history, valueKeys) {
  if (!Array.isArray(history)) return [];

  return history
    .map((item) => {
      const valueKey = valueKeys.find(
        (key) => item[key] !== undefined && item[key] !== null
      );

      return {
        date: item.log_date ?? item.logDate,
        value: Number(valueKey ? item[valueKey] : NaN),
      };
    })
    .filter(
      (item) => item.date && Number.isFinite(item.value)
    );
}

function HistoryChart({
  title,
  description,
  data,
  color,
  unit,
  decimals = 0,
}) {
  if (data.length === 0) {
    return (
      <section className="panel rounded-xl p-5">
        <h2 className="text-lg font-bold">{title}</h2>
        <p className="mt-1 text-sm text-gray-400">
          {description}
        </p>

        <div className="state-card mt-5">
          <h3>Belum ada data</h3>
          <p>
            Grafik akan muncul setelah data pengukuran tercatat.
          </p>
        </div>
      </section>
    );
  }

  const width = 680;
  const height = 260;

  const left = 65;
  const right = 25;
  const top = 25;
  const bottom = 48;

  const values = data.map((item) => item.value);

  let minValue = Math.min(...values);
  let maxValue = Math.max(...values);

  if (minValue === maxValue) {
    const padding = Math.max(Math.abs(minValue) * 0.1, 1);
    minValue -= padding;
    maxValue += padding;
  } else {
    const padding = (maxValue - minValue) * 0.12;
    minValue -= padding;
    maxValue += padding;
  }

  const chartWidth = width - left - right;
  const chartHeight = height - top - bottom;

  const coordinates = data.map((item, index) => {
    const x =
      left +
      (index / Math.max(data.length - 1, 1)) * chartWidth;

    const y =
      top +
      ((maxValue - item.value) / (maxValue - minValue)) *
        chartHeight;

    return { ...item, x, y };
  });

  const linePoints = coordinates
    .map((point) => `${point.x},${point.y}`)
    .join(" ");

  const gridValues = Array.from(
    { length: 5 },
    (_, index) => maxValue - ((maxValue - minValue) / 4) * index
  );

  const labelIndexes = [
    0,
    Math.floor((data.length - 1) / 2),
    data.length - 1,
  ];

  const uniqueLabelIndexes = [...new Set(labelIndexes)];

  return (
    <section className="panel min-w-0 rounded-xl p-4 md:p-6">
      <div className="mb-5">
        <h2 className="text-lg font-bold">{title}</h2>
        <p className="mt-1 text-sm text-gray-400">
          {description}
        </p>
      </div>

      <div className="w-full overflow-x-auto">
        <svg
          viewBox={`0 0 ${width} ${height}`}
          role="img"
          aria-label={`${title} history chart`}
          className="h-auto w-full"
          style={{ minWidth: 300 }}
        >
          {gridValues.map((value, index) => {
            const y = top + (index / 4) * chartHeight;

            return (
              <g key={index}>
                <line
                  x1={left}
                  y1={y}
                  x2={width - right}
                  y2={y}
                  stroke="#454849"
                  strokeDasharray="4 5"
                />

                <text
                  x={left - 10}
                  y={y + 4}
                  fill="#9CA3AF"
                  fontSize="11"
                  textAnchor="end"
                >
                  {formatNumber(value, decimals)}
                </text>
              </g>
            );
          })}

          <polyline
            points={linePoints}
            fill="none"
            stroke={color}
            strokeWidth="3"
            strokeLinecap="round"
            strokeLinejoin="round"
          />

          {coordinates.map((point, index) => (
            <g key={`${point.date}-${index}`}>
              <circle
                cx={point.x}
                cy={point.y}
                r="5"
                fill={color}
                stroke="#17191A"
                strokeWidth="2"
              >
                <title>
                  {formatDate(point.date)}:{" "}
                  {formatNumber(point.value, decimals)} {unit}
                </title>
              </circle>
            </g>
          ))}

          {uniqueLabelIndexes.map((index) => {
            const point = coordinates[index];

            return (
              <text
                key={index}
                x={point.x}
                y={height - 14}
                fill="#9CA3AF"
                fontSize="11"
                textAnchor={
                  index === 0
                    ? "start"
                    : index === data.length - 1
                      ? "end"
                      : "middle"
                }
              >
                {formatDate(point.date)}
              </text>
            );
          })}
        </svg>
      </div>

      <div className="mt-3 flex items-center gap-2 text-xs text-gray-400">
        <span
          className="h-2 w-2 rounded-full"
          style={{ background: color }}
        />
        {unit}
      </div>
    </section>
  );
}

function MetricCard({ label, value, note, Icon }) {
  return (
    <article className="rounded-xl border border-white/10 bg-[var(--ff-surface)] p-4">
      <div className="flex items-center justify-between gap-2">
        <p className="text-sm text-gray-400">{label}</p>
        <Icon className="icon text-[#12e6df]" />
      </div>

      <p className="my-3 text-2xl font-bold">{value}</p>

      <p className="text-xs text-gray-500">{note}</p>
    </article>
  );
}

export default async function ClientProgressPage({ searchParams }) {
  const params = await searchParams;
  const requestedClientId = params?.clientId;

  let clients = [];
  let clientsError = "";

  try {
    const response = await serverGet("/trainer/clients");
    clients = response?.data?.clients ?? [];
  } catch (error) {
    if (error.status === 401) {
      redirect("/login");
    }

    clientsError =
      error.status === 403
        ? "Hanya trainer yang dapat melihat perkembangan klien."
        : error.message || "Gagal mengambil daftar klien.";
  }

  const selectedClient =
    clients.find(
      (client) =>
        String(client.client_id ?? client.id) ===
        String(requestedClientId)
    ) ?? clients[0];

  const selectedClientId = selectedClient
    ? selectedClient.client_id ?? selectedClient.id
    : null;

  let stats = null;
  let statsError = "";

  if (selectedClientId) {
    try {
      const response = await serverGet(
        `/clients/${encodeURIComponent(selectedClientId)}/stats?days=30`
      );

      stats = response?.data?.stats ?? null;
    } catch (error) {
      if (error.status === 401) {
        redirect("/login");
      }

      statsError =
        error.message || "Gagal mengambil statistik klien.";
    }
  }

  const weightHistory = normalizeHistory(
    stats?.weightHistory,
    ["logged_weight", "loggedWeight"]
  );

  const stepHistory = normalizeHistory(
    stats?.stepHistory,
    ["step_count", "stepCount"]
  );

  const latestWeight = weightHistory.at(-1)?.value;

  const totalSteps =
    stats?.totalSteps ??
    stepHistory.reduce((sum, item) => sum + item.value, 0);

  const averageSteps =
    stats?.avgSteps ??
    (stepHistory.length
      ? Math.round(totalSteps / stepHistory.length)
      : 0);

  const daysTracked =
    stats?.daysTracked ?? stepHistory.length;

  return (
    <>
      {/* Page Heading */}
      <section className="page-heading">
        <div>
          <p className="eyebrow">PROGRESS MONITORING</p>

          <h1>Client Progress</h1>

          <p>
            Monitor perkembangan berat badan dan aktivitas
            klien berdasarkan data harian.
          </p>
        </div>
      </section>

      {/* Client Selector */}
      <section className="panel mb-6 rounded-xl p-4">
        <form
          method="GET"
          action="/client-progress"
          className="flex flex-wrap items-end gap-3"
        >
          <div className="min-w-0 flex-1">
            <label
              htmlFor="clientId"
              className="mb-2 block text-sm font-semibold"
            >
              Select Client
            </label>

            <select
              id="clientId"
              name="clientId"
              defaultValue={selectedClientId ?? ""}
              disabled={clients.length === 0}
              className="w-full rounded-lg border border-white/10 bg-[#202324] px-4 py-3 text-sm text-white"
            >
              {clients.length === 0 && (
                <option value="">No clients available</option>
              )}

              {clients.map((client) => {
                const id = client.client_id ?? client.id;

                return (
                  <option key={id} value={id}>
                    {client.client_name ||
                      client.client_email ||
                      `Client ${id}`}
                  </option>
                );
              })}
            </select>
          </div>

          <button
            type="submit"
            disabled={clients.length === 0}
            className="button button-primary"
          >
            View Progress
          </button>
        </form>

        {selectedClient && (
          <p className="mt-3 text-xs text-gray-400">
            Showing progress for{" "}
            <span className="font-semibold text-[#12e6df]">
              {selectedClient.client_name ||
                selectedClient.client_email}
            </span>
            {" "}· Last 30 days
          </p>
        )}
      </section>

      {clientsError && (
        <section className="state-card mb-6">
          <h2>Gagal memuat klien</h2>
          <p>{clientsError}</p>
        </section>
      )}

      {!clientsError && clients.length === 0 && (
        <section className="panel">
          <div className="state-card">
            <h2>Belum Ada Klien</h2>
            <p>
              Tambahkan klien terlebih dahulu untuk melihat
              data perkembangan.
            </p>
          </div>
        </section>
      )}

      {/* Statistics */}
      {selectedClient && (
        <>
          {statsError ? (
            <section className="state-card mb-6">
              <h2>Gagal memuat progress</h2>
              <p>{statsError}</p>
            </section>
          ) : (
            <>
              <div className="metric-grid mb-6">
                <MetricCard
                  label="Latest Weight"
                  value={
                    latestWeight !== undefined
                      ? `${formatNumber(latestWeight, 1)} kg`
                      : "-"
                  }
                  note="Latest recorded measurement"
                  Icon={Weight}
                />

                <MetricCard
                  label="Total Steps"
                  value={formatNumber(totalSteps)}
                  note="Recorded in the last 30 days"
                  Icon={Footprints}
                />

                <MetricCard
                  label="Average Steps"
                  value={formatNumber(averageSteps)}
                  note="Average per recorded day"
                  Icon={TrendingUp}
                />

                <MetricCard
                  label="Days Tracked"
                  value={formatNumber(daysTracked)}
                  note="Recorded activity days"
                  Icon={CalendarDays}
                />
              </div>

              {/* Weight Chart */}
              <div className="mb-6">
                <HistoryChart
                  title="Weight Progress"
                  description="Recorded body weight over the last 30 days."
                  data={weightHistory}
                  color="#12E6DF"
                  unit="kg"
                  decimals={1}
                />
              </div>

              {/* Steps Chart */}
              <div className="mb-6">
                <HistoryChart
                  title="Daily Steps"
                  description="Recorded daily step count over the last 30 days."
                  data={stepHistory}
                  color="#60A5FA"
                  unit="steps"
                />
              </div>

              {/* Raw History Table */}
              <section className="panel rounded-xl p-4 md:p-6">
                <h2 className="text-lg font-bold">
                  Daily Activity History
                </h2>

                <p className="mt-1 text-sm text-gray-400">
                  Recorded weight and step count.
                </p>

                {stepHistory.length === 0 &&
                weightHistory.length === 0 ? (
                  <div className="state-card mt-5">
                    <h3>Belum Ada Data Progress</h3>
                    <p>
                      Data akan muncul setelah pengukuran
                      dan aktivitas harian dicatat.
                    </p>
                  </div>
                ) : (
                  <div className="table-wrapper mt-5">
                    <table className="data-table">
                      <thead>
                        <tr>
                          <th>Date</th>
                          <th>Weight (kg)</th>
                          <th>Steps</th>
                        </tr>
                      </thead>

                      <tbody>
                        {[
                          ...new Set([
                            ...weightHistory.map((item) =>
                              String(item.date).slice(0, 10)
                            ),
                            ...stepHistory.map((item) =>
                              String(item.date).slice(0, 10)
                            ),
                          ]),
                        ]
                          .sort((a, b) => b.localeCompare(a))
                          .map((date) => {
                            const weight = weightHistory.find(
                              (item) =>
                                String(item.date).slice(0, 10) === date
                            );

                            const steps = stepHistory.find(
                              (item) =>
                                String(item.date).slice(0, 10) === date
                            );

                            return (
                              <tr key={date}>
                                <td>{formatDate(date)}</td>
                                <td>
                                  {weight
                                    ? formatNumber(weight.value, 1)
                                    : "-"}
                                </td>
                                <td>
                                  {steps
                                    ? formatNumber(steps.value)
                                    : "-"}
                                </td>
                              </tr>
                            );
                          })}
                      </tbody>
                    </table>
                  </div>
                )}
              </section>
            </>
          )}
        </>
      )}
    </>
  );
}