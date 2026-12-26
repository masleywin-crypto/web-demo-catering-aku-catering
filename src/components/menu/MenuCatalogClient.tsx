"use client";

import { useMemo, useState } from "react";
import { Search, SlidersHorizontal, RotateCcw } from "lucide-react";
import type { Category, MenuAvailability, MenuItem } from "@/lib/types";
import { AVAILABILITY_LABELS } from "@/lib/constants";
import { buildCategoryLookup } from "@/lib/utils";
import { MenuCard } from "@/components/ui/MenuCard";

interface MenuCatalogClientProps {
  categories: Category[];
  menuItems: MenuItem[];
}

type SortKey = "recommended" | "price_asc" | "price_desc" | "name_asc";

export function MenuCatalogClient({ categories, menuItems }: MenuCatalogClientProps) {
  const [search, setSearch] = useState("");
  const [categoryId, setCategoryId] = useState("all");
  const [availability, setAvailability] = useState<MenuAvailability | "all">("all");
  const [sortBy, setSortBy] = useState<SortKey>("recommended");
  const [visibleCount, setVisibleCount] = useState(12);

  const categoryLookup = useMemo(() => buildCategoryLookup(categories), [categories]);
  const hasAnyPricedItem = useMemo(() => menuItems.some((m) => m.price !== null), [menuItems]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    const list = menuItems.filter((item) => {
      if (categoryId !== "all" && item.categoryId !== categoryId) return false;
      if (availability !== "all" && item.availability !== availability) return false;
      if (q) {
        const haystack = [
          item.name,
          item.description,
          categoryLookup[item.categoryId] || "",
          ...item.tags,
        ]
          .join(" ")
          .toLowerCase();
        if (!haystack.includes(q)) return false;
      }
      return true;
    });

    const sorted = [...list];
    if (sortBy === "price_asc") {
      sorted.sort((a, b) => (a.price ?? Number.MAX_SAFE_INTEGER) - (b.price ?? Number.MAX_SAFE_INTEGER));
    } else if (sortBy === "price_desc") {
      sorted.sort((a, b) => (b.price ?? -1) - (a.price ?? -1));
    } else if (sortBy === "name_asc") {
      sorted.sort((a, b) => a.name.localeCompare(b.name, "id"));
    } else {
      sorted.sort((a, b) => a.sortOrder - b.sortOrder);
    }
    return sorted;
  }, [menuItems, categoryId, availability, search, sortBy, categoryLookup]);

  const resetFilters = () => {
    setSearch("");
    setCategoryId("all");
    setAvailability("all");
    setSortBy("recommended");
  };

  const displayed = filtered.slice(0, visibleCount);

  return (
    <div>
      <div className="border border-[#DFD4C5] bg-white p-5">
        <div className="mb-4 flex items-center justify-between gap-4">
          <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.16em] text-[#9F7F52]">
            <SlidersHorizontal className="h-4 w-4" />
            Pencarian & Filter Menu
          </div>
          <button
            type="button"
            onClick={resetFilters}
            className="inline-flex items-center gap-1.5 text-xs font-medium text-[#655C54] hover:text-[#32251F]"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Reset
          </button>
        </div>

        <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-5">
          <div className="relative lg:col-span-2">
            <label htmlFor="menu-search" className="sr-only">Cari menu</label>
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#847B72]" />
            <input
              id="menu-search"
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Cari nasi liwet, rendang, bento, snack..."
              className="input-editorial !pl-9"
            />
          </div>

          <div>
            <label htmlFor="menu-category" className="sr-only">Kategori</label>
            <select
              id="menu-category"
              value={categoryId}
              onChange={(e) => setCategoryId(e.target.value)}
              className="input-editorial"
            >
              <option value="all">Semua Kategori</option>
              {categories.map((cat) => (
                <option key={cat.id} value={cat.id}>
                  {cat.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="menu-availability" className="sr-only">Ketersediaan</label>
            <select
              id="menu-availability"
              value={availability}
              onChange={(e) => setAvailability(e.target.value as MenuAvailability | "all")}
              className="input-editorial"
            >
              <option value="all">Semua Status</option>
              {(Object.keys(AVAILABILITY_LABELS) as MenuAvailability[]).map((key) => (
                <option key={key} value={key}>
                  {AVAILABILITY_LABELS[key]}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="menu-sort" className="sr-only">Urutkan</label>
            <select
              id="menu-sort"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as SortKey)}
              className="input-editorial"
            >
              <option value="recommended">Urutan Rekomendasi</option>
              <option value="name_asc">Nama A – Z</option>
              {hasAnyPricedItem && (
                <>
                  <option value="price_asc">Harga Terendah</option>
                  <option value="price_desc">Harga Tertinggi</option>
                </>
              )}
            </select>
          </div>
        </div>
      </div>

      <p className="mt-6 text-sm text-[#655C54]">
        Menampilkan <strong className="text-[#32251F]">{displayed.length}</strong> dari{" "}
        <strong className="text-[#32251F]">{filtered.length}</strong> menu
      </p>

      {displayed.length === 0 ? (
        <div className="mt-6 border border-[#DFD4C5] bg-white px-6 py-16 text-center">
          <p className="font-editorial text-2xl text-[#32251F]">Menu tidak ditemukan</p>
          <p className="mt-2 text-sm text-[#655C54]">
            Coba ubah kata kunci pencarian atau reset filter untuk melihat seluruh katalog.
          </p>
          <button type="button" onClick={resetFilters} className="btn-secondary mt-6">
            Tampilkan Semua Menu
          </button>
        </div>
      ) : (
        <>
          <div className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {displayed.map((item) => (
              <MenuCard
                key={item.id}
                item={item}
                categoryName={categoryLookup[item.categoryId]}
              />
            ))}
          </div>
          {visibleCount < filtered.length && (
            <div className="mt-10 text-center">
              <button
                type="button"
                onClick={() => setVisibleCount((prev) => prev + 12)}
                className="btn-secondary"
              >
                Muat Lebih Banyak ({filtered.length - visibleCount} tersisa)
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
}
