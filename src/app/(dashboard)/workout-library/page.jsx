import Link from "next/link";
import { redirect } from "next/navigation";
import { ArrowLeft, ArrowRight, Dumbbell, Search, SlidersHorizontal } from "lucide-react";

import { serverGet } from "../../../lib/server-api";
import {
  Badge,
  Button,
  Card,
  CardContent,
  Input,
  Label,
  Select,
} from "../../../components/ui";
import { EmptyState } from "../../../components/empty-state";

export const metadata = {
  title: "Katalog Latihan | FlowFits",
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

function levelBadgeVariant(level) {
  switch (String(level).toLowerCase()) {
    case "beginner":
      return "success";
    case "intermediate":
      return "warning";
    case "expert":
      return "danger";
    default:
      return "neutral";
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
    <div className="space-y-6">
      <div>
        <p className="text-xs font-bold uppercase tracking-[0.16em] text-[#12E6DF]">
          KATALOG LATIHAN
        </p>
        <h1 className="mt-1.5 text-2xl font-extrabold tracking-tight text-white sm:text-3xl">
          Perpustakaan Gerakan Latihan
        </h1>
        <p className="mt-1 text-sm text-zinc-400">
          Cari gerakan berdasarkan nama, bagian tubuh, alat, dan level. Katalog ini dipakai juga oleh AI weekly plan generator.
        </p>
      </div>

      {/* Filter Bar */}
      <Card>
        <CardContent className="p-5">
          <form
            method="GET"
            action="/workout-library"
            className="grid gap-4 md:grid-cols-[1.4fr_1fr_1fr_1fr_auto]"
          >
            <div>
              <Label htmlFor="q">Cari Latihan</Label>
              <div className="relative">
                <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-500" />
                <Input
                  id="q"
                  name="q"
                  type="search"
                  defaultValue={q}
                  placeholder="Bench press, squat, plank..."
                  className="pl-9"
                />
              </div>
            </div>

            <div>
              <Label htmlFor="bodyPart">Bagian Tubuh</Label>
              <Select id="bodyPart" name="bodyPart" defaultValue={bodyPart}>
                <option value="">Semua</option>
                {(filters.bodyParts ?? []).map((item) => (
                  <option key={item} value={item}>
                    {item}
                  </option>
                ))}
              </Select>
            </div>

            <div>
              <Label htmlFor="equipment">Alat</Label>
              <Select id="equipment" name="equipment" defaultValue={equipment}>
                <option value="">Semua</option>
                {(filters.equipment ?? []).map((item) => (
                  <option key={item} value={item}>
                    {item}
                  </option>
                ))}
              </Select>
            </div>

            <div>
              <Label htmlFor="level">Level</Label>
              <Select id="level" name="level" defaultValue={level}>
                <option value="">Semua</option>
                {(filters.levels ?? []).map((item) => (
                  <option key={item} value={item}>
                    {item}
                  </option>
                ))}
              </Select>
            </div>

            <div className="flex items-end gap-2">
              <Button type="submit" variant="primary" size="md">
                <SlidersHorizontal className="h-4 w-4" />
                <span>Filter</span>
              </Button>
              {hasFilters && (
                <Link
                  href="/workout-library"
                  className="inline-flex h-10 items-center justify-center rounded-xl border border-white/12 bg-[#181B1D] px-4 text-xs font-semibold text-zinc-200 transition hover:border-white/25 hover:text-white"
                >
                  Reset
                </Link>
              )}
            </div>
          </form>
        </CardContent>
      </Card>

      {error ? (
        <Card aria-live="polite">
          <CardContent className="p-6">
            <div className="rounded-xl border border-red-500/25 bg-red-500/10 p-4 text-sm text-red-200">
              {error}
            </div>
          </CardContent>
        </Card>
      ) : exercises.length === 0 ? (
        <Card aria-live="polite">
          <CardContent className="p-8">
            <EmptyState
              icon={Dumbbell}
              title="Latihan Tidak Ditemukan"
              description="Coba kata kunci lain atau reset filter untuk melihat seluruh katalog."
            />
          </CardContent>
        </Card>
      ) : (
        <>
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-zinc-400">
            <span>
              Menampilkan{" "}
              <strong className="text-white">{exercises.length}</strong> dari{" "}
              <strong className="text-white">
                {Number(pagination.total ?? 0).toLocaleString("id-ID")}
              </strong>{" "}
              latihan
            </span>
            <span className="font-mono">
              Halaman {page} / {totalPages}
            </span>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {exercises.map((exercise) => (
              <Card key={exercise.exerciseId} variant="interactive">
                <CardContent className="p-5">
                  <div className="flex items-start gap-3">
                    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#12E6DF]/12 text-[#12E6DF]">
                      <Dumbbell className="h-4 w-4" aria-hidden="true" />
                    </span>
                    <div className="min-w-0">
                      <h2 className="truncate text-sm font-bold text-white">
                        {exercise.exerciseName}
                      </h2>
                      <p className="mt-0.5 text-xs text-zinc-400">
                        {exercise.bodyPart} · {exercise.equipment}
                      </p>
                    </div>
                  </div>

                  <p className="mt-3 line-clamp-3 min-h-[54px] text-xs leading-relaxed text-zinc-400">
                    {exercise.description ||
                      "Deskripsi gerakan belum tersedia di dataset."}
                  </p>

                  <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-white/[0.06] pt-3">
                    <Badge variant={levelBadgeVariant(exercise.level)}>
                      {exercise.level}
                    </Badge>
                    <Badge variant="neutral">{exercise.exerciseType}</Badge>
                    <span className="ml-auto font-mono text-[10px] text-zinc-500">
                      {exercise.exerciseId}
                    </span>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>

          {totalPages > 1 && (
            <nav
              className="flex flex-wrap items-center justify-between gap-3 pt-2"
              aria-label="Pagination"
            >
              {page > 1 ? (
                <Link
                  href={pageHref(page - 1)}
                  className="inline-flex h-10 items-center gap-2 rounded-xl border border-white/12 bg-[#181B1D] px-4 text-xs font-semibold text-zinc-200 transition hover:border-[#12E6DF]/40 hover:text-[#12E6DF]"
                >
                  <ArrowLeft className="h-3.5 w-3.5" />
                  <span>Sebelumnya</span>
                </Link>
              ) : (
                <span />
              )}
              <span className="font-mono text-xs text-zinc-400">
                Halaman {page} dari {totalPages}
              </span>
              {page < totalPages ? (
                <Link
                  href={pageHref(page + 1)}
                  className="inline-flex h-10 items-center gap-2 rounded-xl border border-white/12 bg-[#181B1D] px-4 text-xs font-semibold text-zinc-200 transition hover:border-[#12E6DF]/40 hover:text-[#12E6DF]"
                >
                  <span>Berikutnya</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              ) : (
                <span />
              )}
            </nav>
          )}
        </>
      )}
    </div>
  );
}
