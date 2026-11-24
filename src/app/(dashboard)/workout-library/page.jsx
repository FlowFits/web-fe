import Link from "next/link";
import { redirect } from "next/navigation";
import { Dumbbell, Search, SlidersHorizontal } from "lucide-react";

import { serverGet } from "../../../lib/server-api";

export const metadata = {
  title: "Workout Library | FlowFits",
};

const PAGE_SIZE = 24;

function buildQuery(params) {
  const query = new URLSearchParams();

  for (const [key, value] of Object.entries(params)) {
    if (value !== undefined && value !== null && String(value).trim() !== "") {
      query.set(key, String(value));
    }
  }

  return query.toString();
}

function levelClass(level) {
  switch (String(level).toLowerCase()) {
    case "beginner":
      return "bg-emerald-400/10 text-emerald-300 border-emerald-400/20";
    case "intermediate":
      return "bg-amber-400/10 text-amber-300 border-amber-400/20";
    case "expert":
      return "bg-red-400/10 text-red-300 border-red-400/20";
    default:
      return "bg-white/5 text-gray-300 border-white/10";
  }
}

export default async function WorkoutLibraryPage({ searchParams }) {
  const params = await searchParams;

  const q = String(params?.q ?? "").trim();
  const bodyPart = String(params?.bodyPart ?? "");
  const equipment = String(params?.equipment ?? "");
  const level = String(params?.level ?? "");
  const page = Math.max(Number(params?.page) || 1, 1);
  const offset = (page - 1) * PAGE_SIZE;

  const query = buildQuery({
    q,
    bodyPart,
    equipment,
    level,
    limit: PAGE_SIZE,
    offset,
  });

  let exercises = [];
  let filters = { bodyParts: [], equipment: [], levels: [], exerciseTypes: [] };
  let pagination = { total: 0, limit: PAGE_SIZE, offset: 0 };
  let error = "";

  try {
    const response = await serverGet(`/exercises?${query}`);
    exercises = response?.data?.exercises ?? [];
    filters = response?.data?.filters ?? filters;
    pagination = response?.data?.pagination ?? pagination;
  } catch (err) {
    if (err.status === 401) {
      redirect("/login");
    }
    error = err.message || "Gagal memuat katalog latihan.";
  }

  const totalPages = Math.max(
    Math.ceil((pagination.total || 0) / PAGE_SIZE),
    1
  );
  const hasFilters = Boolean(q || bodyPart || equipment || level);

  const pageHref = (targetPage) =>
    `/workout-library?${buildQuery({
      q,
      bodyPart,
      equipment,
      level,
      page: targetPage,
    })}`;

  return (
    <>
      <section className="page-heading">
        <div>
          <p className="eyebrow">WORKOUT LIBRARY</p>
          <h1>Katalog Latihan</h1>
          <p>
            Cari gerakan berdasarkan nama, bagian tubuh, alat, dan level.
            Katalog ini dipakai juga oleh AI weekly plan generator.
          </p>
        </div>
      </section>

      <section className="panel mb-6 rounded-xl p-4">
        <form
          method="GET"
          action="/workout-library"
          className="grid gap-3 md:grid-cols-[1.4fr_1fr_1fr_1fr_auto]"
        >
          <div>
            <label
              htmlFor="q"
              className="mb-2 block text-sm font-semibold"
            >
              Cari latihan
            </label>
            <div className="relative">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-500" />
              <input
                id="q"
                name="q"
                type="search"
                defaultValue={q}
                placeholder="Bench press, squat, plank..."
                className="w-full rounded-lg border border-white/10 bg-[#202324] py-3 pl-9 pr-3 text-sm text-white"
              />
            </div>
          </div>

          <div>
            <label
              htmlFor="bodyPart"
              className="mb-2 block text-sm font-semibold"
            >
              Bagian tubuh
            </label>
            <select
              id="bodyPart"
              name="bodyPart"
              defaultValue={bodyPart}
              className="w-full rounded-lg border border-white/10 bg-[#202324] px-3 py-3 text-sm text-white"
            >
              <option value="">Semua</option>
              {(filters.bodyParts ?? []).map((item) => (
                <option key={item} value={item}>
                  {item}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label
              htmlFor="equipment"
              className="mb-2 block text-sm font-semibold"
            >
              Alat
            </label>
            <select
              id="equipment"
              name="equipment"
              defaultValue={equipment}
              className="w-full rounded-lg border border-white/10 bg-[#202324] px-3 py-3 text-sm text-white"
            >
              <option value="">Semua</option>
              {(filters.equipment ?? []).map((item) => (
                <option key={item} value={item}>
                  {item}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label
              htmlFor="level"
              className="mb-2 block text-sm font-semibold"
            >
              Level
            </label>
            <select
              id="level"
              name="level"
              defaultValue={level}
              className="w-full rounded-lg border border-white/10 bg-[#202324] px-3 py-3 text-sm text-white"
            >
              <option value="">Semua</option>
              {(filters.levels ?? []).map((item) => (
                <option key={item} value={item}>
                  {item}
                </option>
              ))}
            </select>
          </div>

          <div className="flex items-end gap-2">
            <button type="submit" className="button button-primary">
              <SlidersHorizontal className="icon" />
              Filter
            </button>
            {hasFilters && (
              <Link
                href="/workout-library"
                className="button button-secondary"
              >
                Reset
              </Link>
            )}
          </div>
        </form>
      </section>

      {error && (
        <section className="panel mb-6" aria-live="polite">
          <div className="state-card">
            <h2>Gagal memuat katalog</h2>
            <p>{error}</p>
          </div>
        </section>
      )}

      {!error && exercises.length === 0 && (
        <section className="panel" aria-live="polite">
          <div className="state-card">
            <h2>Latihan tidak ditemukan</h2>
            <p>
              Coba kata kunci lain atau reset filter untuk melihat seluruh
              katalog.
            </p>
          </div>
        </section>
      )}

      {!error && exercises.length > 0 && (
        <>
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2 text-sm text-gray-400">
            <span>
              Menampilkan {exercises.length} dari{" "}
              {Number(pagination.total ?? 0).toLocaleString("id-ID")} latihan
            </span>
            <span>
              Halaman {page} dari {totalPages}
            </span>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {exercises.map((exercise) => (
              <article
                key={exercise.exerciseId}
                className="rounded-xl border border-white/10 bg-[var(--ff-surface)] p-4"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="flex min-w-0 items-start gap-3">
                    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#12e6df]/10 text-[#12e6df]">
                      <Dumbbell className="h-4 w-4" />
                    </span>
                    <div className="min-w-0">
                      <h2 className="truncate text-sm font-bold">
                        {exercise.exerciseName}
                      </h2>
                      <p className="mt-0.5 text-xs text-gray-400">
                        {exercise.bodyPart} · {exercise.equipment}
                      </p>
                    </div>
                  </div>
                </div>

                <p className="mt-3 line-clamp-3 min-h-[48px] text-xs leading-5 text-gray-400">
                  {exercise.description ||
                    "Deskripsi gerakan belum tersedia di dataset."}
                </p>

                <div className="mt-3 flex flex-wrap items-center gap-2">
                  <span
                    className={`rounded-full border px-2.5 py-1 text-[11px] font-semibold ${levelClass(
                      exercise.level
                    )}`}
                  >
                    {exercise.level}
                  </span>
                  <span className="rounded-full border border-white/10 bg-white/5 px-2.5 py-1 text-[11px] text-gray-300">
                    {exercise.exerciseType}
                  </span>
                  <span className="ml-auto font-mono text-[10px] text-gray-500">
                    {exercise.exerciseId}
                  </span>
                </div>
              </article>
            ))}
          </div>

          {totalPages > 1 && (
            <nav
              className="mt-6 flex flex-wrap items-center justify-between gap-3"
              aria-label="Pagination"
            >
              {page > 1 ? (
                <Link href={pageHref(page - 1)} className="button button-secondary">
                  ← Sebelumnya
                </Link>
              ) : (
                <span />
              )}
              <span className="text-sm text-gray-400">
                {page} / {totalPages}
              </span>
              {page < totalPages ? (
                <Link href={pageHref(page + 1)} className="button button-secondary">
                  Berikutnya →
                </Link>
              ) : (
                <span />
              )}
            </nav>
          )}
        </>
      )}
    </>
  );
}
