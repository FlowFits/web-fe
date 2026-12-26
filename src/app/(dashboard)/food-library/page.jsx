import { redirect } from "next/navigation";
import { serverGet } from "../../../lib/server-api";
import { FoodCatalogManager } from "./food-catalog-manager";

export const metadata = {
  title: "Katalog Makanan | FlowFits",
};

const PAGE_SIZE = 24;

export default async function FoodLibraryPage() {
  let foods = [];
  let pagination = { total: 0, limit: PAGE_SIZE, offset: 0 };
  let error = "";
  let initialRole = null;

  try {
    const [meRes, foodRes] = await Promise.all([
      serverGet("/auth/me"),
      serverGet(`/foods?limit=${PAGE_SIZE}&offset=0`),
    ]);
    initialRole = meRes?.data?.user?.role ?? null;
    foods = foodRes?.data?.foods ?? [];
    pagination = foodRes?.data?.pagination ?? pagination;
  } catch (err) {
    if (err.status === 401) {
      redirect("/login");
    }
    error = err.message || "Gagal memuat katalog makanan.";
  }

  return (
    <FoodCatalogManager
      initialFoods={foods}
      initialPagination={pagination}
      initialError={error}
      initialRole={initialRole}
    />
  );
}
