import Link from "next/link";
import { redirect } from "next/navigation";
import {
  ArrowLeft,
  ArrowRight,
  Flame,
  Salad,
  Search,
  SlidersHorizontal,
} from "lucide-react";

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
  title: "Katalog Makanan | FlowFits",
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

function menuTypeBadgeVariant(menuType) {
  const upper = String(menuType || "").toUpperCase();
  if (upper === "INDONESIA") return "primary";
  if (upper === "INTERNATIONAL") return "info";
  return "neutral";
}

function menuTypeLabel(menuType) {
  const upper = String(menuType || "").toUpperCase();
  if (upper === "INDONESIA") return "Indonesia";
  if (upper === "INTERNATIONAL") return "Internasional";
  return menuType || "-";
}

export default async function FoodLibraryPage({ searchParams }) {
  const params = await searchParams;

  const q = String(params?.q ?? "").trim();
  const menuType = String(params?.menuType ?? "").trim().toUpperCase();
  const rawGrams = String(params?.grams ?? "").trim();
  const parsedGrams = Number(rawGrams);
  const grams =
    rawGrams !== "" && Number.isFinite(parsedGrams) && parsedGrams > 0
      ? String(parsedGrams)
      : "";
  const page = Math.max(Number(params?.page) || 1, 1);
  const offset = (page - 1) * PAGE_SIZE;

  const query = buildQuery({
    q,
    menuType,
    grams,
    limit: PAGE_SIZE,
    offset,
  });

  let foods = [];
  let pagination = { total: 0, limit: PAGE_SIZE, offset: 0 };
  let error = "";

  try {
    const response = await serverGet(`/foods?${query}`);
    foods = response?.data?.foods ?? [];
    pagination = response?.data?.pagination ?? pagination;
  } catch (err) {
    if (err.status === 401) {
      redirect("/login");
    }
    error = err.message || "Gagal memuat katalog makanan.";
  }

  const totalPages = Math.max(
    Math.ceil((pagination.total || 0) / PAGE_SIZE),
    1
  );
  const hasFilters = Boolean(q || menuType || grams);

  const pageHref = (targetPage) =>
    `/food-library?${buildQuery({
      q,
      menuType,
      grams,
      page: targetPage,
    })}`;

  return (
    <div className="space-y-6">
      <div>
        <p className="text-xs font-bold uppercase tracking-[0.16em] text-[#12E6DF]">
          KATALOG MAKANAN
        </p>
        <h1 className="mt-1.5 text-2xl font-extrabold tracking-tight text-white sm:text-3xl">
          Perpustakaan Nutrisi &amp; Makanan
        </h1>
        <p className="mt-1 text-sm text-zinc-400">
          Cari referensi kalori, makronutrien, dan preset porsi rumah tangga
          (URT) untuk menu Indonesia maupun Internasional. Katalog ini dipakai
          juga oleh AI meal plan generator.
        </p>
      </div>

      {/* Filter Bar */}
      <Card>
        <CardContent className="p-5">
          <form
            method="GET"
            action="/food-library"
            className="grid gap-4 md:grid-cols-[1.6fr_1fr_0.9fr_auto]"
          >
            <div>
              <Label htmlFor="q">Cari Makanan</Label>
              <div className="relative">
                <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-500" />
                <Input
                  id="q"
                  name="q"
                  type="search"
                  defaultValue={q}
                  placeholder="Dada ayam, nasi merah, tempe, oatmeal..."
                  className="pl-9"
                />
              </div>
            </div>

            <div>
              <Label htmlFor="menuType">Jenis Menu</Label>
              <Select id="menuType" name="menuType" defaultValue={menuType}>
                <option value="">Semua Menu</option>
                <option value="INDONESIA">Indonesia</option>
                <option value="INTERNATIONAL">Internasional</option>
              </Select>
            </div>

            <div>
              <Label htmlFor="grams">Hitung Porsi (gram)</Label>
              <Input
                id="grams"
                name="grams"
                type="number"
                min="1"
                step="1"
                defaultValue={grams}
                placeholder="Default 100g"
              />
            </div>

            <div className="flex items-end gap-2">
              <Button type="submit" variant="primary" size="md">
                <SlidersHorizontal className="h-4 w-4" />
                <span>Filter</span>
              </Button>
              {hasFilters && (
                <Link
                  href="/food-library"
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
      ) : foods.length === 0 ? (
        <Card aria-live="polite">
          <CardContent className="p-8">
            <EmptyState
              icon={Salad}
              title="Makanan Tidak Ditemukan"
              description="Coba kata kunci lain atau reset filter untuk melihat seluruh katalog makanan."
            />
          </CardContent>
        </Card>
      ) : (
        <>
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-zinc-400">
            <span>
              Menampilkan{" "}
              <strong className="text-white">{foods.length}</strong> dari{" "}
              <strong className="text-white">
                {Number(pagination.total ?? 0).toLocaleString("id-ID")}
              </strong>{" "}
              makanan
              {grams ? (
                <span className="ml-1.5 text-[#12E6DF]">
                  · Nilai nutrisi dihitung per {grams}g
                </span>
              ) : null}
            </span>
            <span className="font-mono">
              Halaman {page} / {totalPages}
            </span>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {foods.map((food) => {
              const nutrition = food.computed || food.per100g || {};
              const basisLabel = food.computed
                ? `per ${food.computed.grams}g`
                : "per 100g";
              const defaultPortion = food.defaultPortion;

              return (
                <Card key={food.foodId} variant="interactive">
                  <CardContent className="flex h-full flex-col justify-between p-5">
                    <div>
                      <div className="flex items-start gap-3">
                        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#12E6DF]/12 text-[#12E6DF]">
                          <Salad className="h-4 w-4" aria-hidden="true" />
                        </span>
                        <div className="min-w-0 flex-1">
                          <h2 className="line-clamp-2 text-sm font-bold text-white">
                            {food.foodName}
                          </h2>
                          <div className="mt-1 flex flex-wrap items-center gap-1.5">
                            <Badge variant={menuTypeBadgeVariant(food.menuType)}>
                              {menuTypeLabel(food.menuType)}
                            </Badge>
                            <span className="font-mono text-[10px] text-zinc-500">
                              {food.foodId}
                            </span>
                          </div>
                        </div>
                      </div>

                      {/* Nutrition Summary */}
                      <div className="mt-4 rounded-xl border border-white/[0.06] bg-[#131617] p-3">
                        <div className="flex items-center justify-between">
                          <span className="flex items-center gap-1.5 font-mono text-sm font-bold text-amber-300">
                            <Flame className="h-3.5 w-3.5" aria-hidden="true" />
                            {nutrition.calories ?? 0} kkal
                          </span>
                          <span className="text-[11px] text-zinc-500">
                            {basisLabel}
                          </span>
                        </div>
                        <div className="mt-2 grid grid-cols-3 gap-2 border-t border-white/[0.06] pt-2 text-center font-mono text-[11px]">
                          <div>
                            <p className="text-[10px] text-zinc-500">Protein</p>
                            <p className="font-semibold text-[#12E6DF]">
                              {nutrition.protein ?? 0}g
                            </p>
                          </div>
                          <div>
                            <p className="text-[10px] text-zinc-500">Karbo</p>
                            <p className="font-semibold text-emerald-300">
                              {nutrition.carbs ?? 0}g
                            </p>
                          </div>
                          <div>
                            <p className="text-[10px] text-zinc-500">Lemak</p>
                            <p className="font-semibold text-rose-300">
                              {nutrition.fats ?? 0}g
                            </p>
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Default URT Portion */}
                    {defaultPortion && (
                      <div className="mt-3 flex items-center justify-between gap-2 border-t border-white/[0.06] pt-3 text-[11px] text-zinc-400">
                        <span className="truncate">
                          Porsi umum: <strong className="text-zinc-200">{defaultPortion.label}</strong> ({defaultPortion.grams}g)
                        </span>
                        <span className="shrink-0 font-mono text-amber-300">
                          {defaultPortion.calories} kkal
                        </span>
                      </div>
                    )}
                  </CardContent>
                </Card>
              );
            })}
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
