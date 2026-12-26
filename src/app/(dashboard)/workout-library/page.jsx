import { redirect } from "next/navigation";
import { serverGet } from "../../../lib/server-api";
import { ExerciseCatalogManager } from "./exercise-catalog-manager";

export const metadata = {
  title: "Katalog Latihan | FlowFits",
};

const PAGE_SIZE = 24;

export default async function WorkoutLibraryPage() {
  let exercises = [];
  let filters = { bodyParts: [], equipment: [], levels: [], exerciseTypes: [] };
  let pagination = { total: 0, limit: PAGE_SIZE, offset: 0 };
  let error = "";
  let initialRole = null;

  try {
    const [meRes, exRes] = await Promise.all([
      serverGet("/auth/me"),
      serverGet(`/exercises?limit=${PAGE_SIZE}&offset=0`),
    ]);
    initialRole = meRes?.data?.user?.role ?? null;
    exercises = exRes?.data?.exercises ?? [];
    filters = exRes?.data?.filters ?? filters;
    pagination = exRes?.data?.pagination ?? pagination;
  } catch (err) {
    if (err.status === 401) {
      redirect("/login");
    }
    error = err.message || "Gagal memuat katalog latihan.";
  }

  return (
    <ExerciseCatalogManager
      initialExercises={exercises}
      initialFilters={filters}
      initialPagination={pagination}
      initialError={error}
      initialRole={initialRole}
    />
  );
}
