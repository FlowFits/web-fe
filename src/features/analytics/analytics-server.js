import "server-only";

import { serverGet } from "../../lib/server-api";

function toNumber(value) {
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : 0;
}

function pickWeight(row) {
  const value = row?.logged_weight ?? row?.loggedWeight ?? row?.weight;
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : null;
}

/**
 * Mengambil data agregat seluruh klien trainer untuk halaman /analytics.
 * Statistik per klien diambil paralel; satu klien gagal tidak menggagalkan
 * keseluruhan halaman.
 */
export async function loadAnalytics({ days = 30 } = {}) {
  const clientsResponse = await serverGet("/trainer/clients");
  const clients = clientsResponse?.data?.clients ?? [];

  const statsResults = await Promise.allSettled(
    clients.map((client) => {
      const clientId = client.client_id ?? client.id;
      return serverGet(
        `/clients/${encodeURIComponent(clientId)}/stats?days=${days}`
      );
    })
  );

  const rows = clients.map((client, index) => {
    const clientId = client.client_id ?? client.id;
    const result = statsResults[index];
    const stats =
      result?.status === "fulfilled"
        ? result.value?.data?.stats ?? null
        : null;

    const weights = (stats?.weightHistory ?? [])
      .map(pickWeight)
      .filter((value) => value !== null);

    const firstWeight = weights.at(0);
    const latestWeight = weights.at(-1);
    const weightChange =
      firstWeight !== undefined && latestWeight !== undefined
        ? latestWeight - firstWeight
        : null;

    const completionRate = toNumber(client.stats?.completionRate);
    const status = client.stats?.status ?? "red";

    return {
      id: clientId,
      name: client.client_name || client.client_email || `Client ${clientId}`,
      email: client.client_email ?? "",
      completionRate,
      status,
      daysTracked: toNumber(stats?.daysTracked ?? client.stats?.daysTracked),
      totalSteps: toNumber(stats?.totalSteps),
      avgSteps: toNumber(stats?.avgSteps),
      latestWeight,
      weightChange,
      statsAvailable: Boolean(stats),
    };
  });

  const withStats = rows.filter((row) => row.statsAvailable);
  const averageCompliance = rows.length
    ? Math.round(
        rows.reduce((sum, row) => sum + row.completionRate, 0) / rows.length
      )
    : 0;

  const summary = {
    totalClients: rows.length,
    averageCompliance,
    totalSteps: withStats.reduce((sum, row) => sum + row.totalSteps, 0),
    averageSteps: withStats.length
      ? Math.round(
          withStats.reduce((sum, row) => sum + row.avgSteps, 0) /
            withStats.length
        )
      : 0,
    needsAttention: rows.filter(
      (row) => row.status === "red" || row.completionRate < 50
    ).length,
  };

  return { rows, summary, days };
}
