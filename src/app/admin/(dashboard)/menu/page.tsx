"use client";

import { useCallback, useEffect, useState } from "react";
import { Pencil, Plus, Trash2, X } from "lucide-react";
import {
  AVAILABILITY_LABELS,
  PRICE_UNIT_LABELS,
  SERVICE_TYPE_LABELS,
} from "@/lib/constants";
import type {
  Category,
  MenuAvailability,
  MenuItem,
  PriceUnit,
  ServiceTypeSlug,
} from "@/lib/types";
import { formatCurrencyIDR } from "@/lib/utils";
import { AssetPathPicker } from "@/components/admin/AssetPathPicker";
import { SafeImage } from "@/components/ui/SafeImage";

const EMPTY_MENU: Omit<MenuItem, "id" | "slug"> = {
  name: "",
  categoryId: "",
  description: "",
  price: 50000,
  priceUnit: "per_pax",
  minimumQty: 20,
  availability: "available",
  imagePath: "/images/menu/nasi-liwet-royal.jpg",
  imageAlt: "Foto hidangan catering",
  tags: [],
  serviceTypes: ["corporate", "private-family"],
  servingNotes: "",
  isFeatured: false,
  isActive: true,
  sortOrder: 10,
};

export default function AdminMenuPage() {
  const [tab, setTab] = useState<"menus" | "categories">("menus");
  const [menus, setMenus] = useState<MenuItem[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const [editingMenu, setEditingMenu] = useState<(Omit<MenuItem, "id" | "slug"> & { id?: string; slug?: string }) | null>(null);
  const [tagsInput, setTagsInput] = useState("");
  const [priceBlank, setPriceBlank] = useState(false);

  const [editingCategory, setEditingCategory] = useState<(Omit<Category, "id" | "slug"> & { id?: string }) | null>(null);
  const [saving, setSaving] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/admin/overview", { cache: "no-store" });
      const json = await res.json();
      if (!res.ok || !json.success) {
        setError(json.message || "Gagal memuat data.");
        return;
      }
      setMenus(json.data.store.menuItems);
      setCategories(json.data.store.categories);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const catLookup = categories.reduce<Record<string, string>>((acc, c) => {
    acc[c.id] = c.name;
    return acc;
  }, {});

  const openNewMenu = () => {
    setEditingMenu({
      ...EMPTY_MENU,
      categoryId: categories[0]?.id || "",
      sortOrder: menus.length + 1,
    });
    setTagsInput("");
    setPriceBlank(false);
  };

  const openEditMenu = (m: MenuItem) => {
    setEditingMenu({ ...m });
    setTagsInput(m.tags.join(", "));
    setPriceBlank(m.price === null);
  };

  const handleSaveMenu = async () => {
    if (!editingMenu) return;
    setSaving(true);
    setError(null);
    setFeedback(null);
    try {
      const payload = {
        ...editingMenu,
        price: priceBlank ? null : Number(editingMenu.price ?? 0),
        tags: tagsInput
          .split(",")
          .map((s) => s.trim())
          .filter(Boolean),
      };
      const res = await fetch("/api/admin/menus", {
        method: editingMenu.id ? "PUT" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const json = await res.json();
      if (!res.ok || !json.success) {
        setError(json.message || "Gagal menyimpan menu.");
        return;
      }
      setFeedback("Menu berhasil disimpan.");
      setEditingMenu(null);
      await load();
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteMenu = async (id: string, name: string) => {
    if (!window.confirm(`Hapus menu "${name}"?`)) return;
    const res = await fetch(`/api/admin/menus?id=${encodeURIComponent(id)}`, { method: "DELETE" });
    const json = await res.json();
    if (!res.ok || !json.success) {
      setError(json.message || "Gagal menghapus menu.");
      return;
    }
    setFeedback("Menu dihapus.");
    await load();
  };

  const handleSaveCategory = async () => {
    if (!editingCategory) return;
    setSaving(true);
    setError(null);
    setFeedback(null);
    try {
      const res = await fetch("/api/admin/categories", {
        method: editingCategory.id ? "PUT" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(editingCategory),
      });
      const json = await res.json();
      if (!res.ok || !json.success) {
        setError(json.message || "Gagal menyimpan kategori.");
        return;
      }
      setFeedback("Kategori berhasil disimpan.");
      setEditingCategory(null);
      await load();
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteCategory = async (id: string, name: string) => {
    if (!window.confirm(`Hapus kategori "${name}"?`)) return;
    const res = await fetch(`/api/admin/categories?id=${encodeURIComponent(id)}`, {
      method: "DELETE",
    });
    const json = await res.json();
    if (!res.ok || !json.success) {
      setError(json.message || "Gagal menghapus kategori.");
      return;
    }
    setFeedback("Kategori dihapus.");
    await load();
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[#DFD4C5] pb-5">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#9F7F52]">
            KATALOG & HARGA
          </p>
          <h1 className="mt-1 font-editorial text-4xl font-medium text-[#32251F]">
            Menu & Kategori
          </h1>
        </div>
        {tab === "menus" ? (
          <button type="button" onClick={openNewMenu} className="btn-primary !py-2.5 text-xs">
            <Plus className="h-4 w-4" />
            Tambah Menu
          </button>
        ) : (
          <button
            type="button"
            onClick={() =>
              setEditingCategory({
                name: "",
                description: "",
                sortOrder: categories.length + 1,
                isActive: true,
              })
            }
            className="btn-primary !py-2.5 text-xs"
          >
            <Plus className="h-4 w-4" />
            Tambah Kategori
          </button>
        )}
      </div>

      <div className="flex gap-2">
        <button
          type="button"
          onClick={() => setTab("menus")}
          className={`border px-4 py-2 text-xs font-semibold uppercase tracking-[0.14em] ${
            tab === "menus" ? "border-[#32251F] bg-[#32251F] text-[#F6F1E9]" : "border-[#DFD4C5] bg-white"
          }`}
        >
          Daftar Menu ({menus.length})
        </button>
        <button
          type="button"
          onClick={() => setTab("categories")}
          className={`border px-4 py-2 text-xs font-semibold uppercase tracking-[0.14em] ${
            tab === "categories" ? "border-[#32251F] bg-[#32251F] text-[#F6F1E9]" : "border-[#DFD4C5] bg-white"
          }`}
        >
          Kategori ({categories.length})
        </button>
      </div>

      {feedback && (
        <div className="border border-[#6A9E74] bg-[#DCE8DE] px-4 py-3 text-sm text-[#1F4A2B]">
          {feedback}
        </div>
      )}
      {error && (
        <div className="border border-[#C98E88] bg-[#F1E1DF] px-4 py-3 text-sm text-[#7A2B26]">
          {error}
        </div>
      )}

      {loading ? (
        <div className="h-48 animate-pulse border border-[#DFD4C5] bg-white" />
      ) : tab === "menus" ? (
        <div className="overflow-x-auto border border-[#DFD4C5] bg-white">
          <table className="w-full min-w-[780px] border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-[#DFD4C5] bg-[#EFE7DC] text-xs uppercase tracking-[0.12em]">
                <th className="px-4 py-3">Menu</th>
                <th className="px-4 py-3">Kategori</th>
                <th className="px-4 py-3">Harga & Basis</th>
                <th className="px-4 py-3">Min.</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EFE7DC]">
              {menus.map((m) => (
                <tr key={m.id}>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-3">
                      <div className="h-12 w-16 shrink-0 overflow-hidden border border-[#DFD4C5] bg-[#EFE7DC]">
                        <SafeImage src={m.imagePath} alt={m.imageAlt} className="h-full w-full object-cover" />
                      </div>
                      <div>
                        <p className="font-medium text-[#32251F]">{m.name}</p>
                        <p className="text-[11px] text-[#655C54]">
                          {m.isFeatured ? "★ Unggulan · " : ""}
                          {m.isActive ? "Aktif" : "Nonaktif"}
                        </p>
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-3 text-[#655C54]">{catLookup[m.categoryId] || "-"}</td>
                  <td className="px-4 py-3">
                    <span className="font-medium text-[#32251F]">
                      {m.price !== null ? formatCurrencyIDR(m.price) : "Hubungi Kami"}
                    </span>
                    <span className="block text-[11px] text-[#655C54]">
                      {PRICE_UNIT_LABELS[m.priceUnit]}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-[#655C54]">{m.minimumQty}</td>
                  <td className="px-4 py-3 text-xs">{AVAILABILITY_LABELS[m.availability]}</td>
                  <td className="px-4 py-3 text-right">
                    <div className="inline-flex gap-1.5">
                      <button
                        type="button"
                        onClick={() => openEditMenu(m)}
                        aria-label={`Edit ${m.name}`}
                        className="border border-[#DFD4C5] p-2 hover:border-[#C4A477]"
                      >
                        <Pencil className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDeleteMenu(m.id, m.name)}
                        aria-label={`Hapus ${m.name}`}
                        className="border border-[#DFD4C5] p-2 text-[#7A2B26] hover:border-[#C98E88]"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {categories.map((c) => (
            <div key={c.id} className="flex items-start justify-between border border-[#DFD4C5] bg-white p-5">
              <div>
                <p className="font-editorial text-2xl text-[#32251F]">{c.name}</p>
                <p className="mt-1 text-xs text-[#655C54]">{c.description}</p>
                <p className="mt-2 text-[11px] text-[#9F7F52]">
                  Urutan: {c.sortOrder} · {c.isActive ? "Aktif" : "Nonaktif"}
                </p>
              </div>
              <div className="flex gap-1.5">
                <button
                  type="button"
                  onClick={() => setEditingCategory({ ...c })}
                  className="border border-[#DFD4C5] p-2 hover:border-[#C4A477]"
                >
                  <Pencil className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => handleDeleteCategory(c.id, c.name)}
                  className="border border-[#DFD4C5] p-2 text-[#7A2B26] hover:border-[#C98E88]"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {editingMenu && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4" onClick={() => setEditingMenu(null)}>
          <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto border border-[#C4A477] bg-white p-6" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between border-b border-[#EFE7DC] pb-3">
              <h2 className="font-editorial text-3xl text-[#32251F]">
                {editingMenu.id ? "Edit Menu" : "Tambah Menu Baru"}
              </h2>
              <button type="button" onClick={() => setEditingMenu(null)}>
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <label className="mb-1 block text-xs font-semibold uppercase tracking-wider">Nama Menu *</label>
                <input
                  type="text"
                  value={editingMenu.name}
                  onChange={(e) => setEditingMenu({ ...editingMenu, name: e.target.value })}
                  className="input-editorial"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold uppercase tracking-wider">Kategori *</label>
                <select
                  value={editingMenu.categoryId}
                  onChange={(e) => setEditingMenu({ ...editingMenu, categoryId: e.target.value })}
                  className="input-editorial"
                >
                  {categories.map((c) => (
                    <option key={c.id} value={c.id}>{c.name}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold uppercase tracking-wider">Status Ketersediaan</label>
                <select
                  value={editingMenu.availability}
                  onChange={(e) =>
                    setEditingMenu({ ...editingMenu, availability: e.target.value as MenuAvailability })
                  }
                  className="input-editorial"
                >
                  {(Object.keys(AVAILABILITY_LABELS) as MenuAvailability[]).map((k) => (
                    <option key={k} value={k}>{AVAILABILITY_LABELS[k]}</option>
                  ))}
                </select>
              </div>
              <div className="sm:col-span-2">
                <label className="mb-1 block text-xs font-semibold uppercase tracking-wider">Deskripsi *</label>
                <textarea
                  rows={3}
                  value={editingMenu.description}
                  onChange={(e) => setEditingMenu({ ...editingMenu, description: e.target.value })}
                  className="input-editorial"
                />
              </div>
              <div>
                <label className="mb-1 flex items-center gap-2 text-xs font-semibold uppercase tracking-wider">
                  <input
                    type="checkbox"
                    checked={priceBlank}
                    onChange={(e) => setPriceBlank(e.target.checked)}
                  />
                  Tanpa Harga (Hubungi Kami)
                </label>
                {!priceBlank && (
                  <input
                    type="number"
                    min={0}
                    value={editingMenu.price ?? 0}
                    onChange={(e) =>
                      setEditingMenu({ ...editingMenu, price: Number(e.target.value) || 0 })
                    }
                    className="input-editorial"
                  />
                )}
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold uppercase tracking-wider">Basis Harga</label>
                <select
                  value={editingMenu.priceUnit}
                  onChange={(e) =>
                    setEditingMenu({ ...editingMenu, priceUnit: e.target.value as PriceUnit })
                  }
                  className="input-editorial"
                >
                  {(Object.keys(PRICE_UNIT_LABELS) as PriceUnit[]).map((k) => (
                    <option key={k} value={k}>{PRICE_UNIT_LABELS[k]}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold uppercase tracking-wider">Minimum Order</label>
                <input
                  type="number"
                  min={1}
                  value={editingMenu.minimumQty}
                  onChange={(e) =>
                    setEditingMenu({ ...editingMenu, minimumQty: Math.max(1, Number(e.target.value) || 1) })
                  }
                  className="input-editorial"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold uppercase tracking-wider">Tags (pisahkan koma)</label>
                <input
                  type="text"
                  value={tagsInput}
                  onChange={(e) => setTagsInput(e.target.value)}
                  placeholder="Signature, Nusantara"
                  className="input-editorial"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="mb-1 block text-xs font-semibold uppercase tracking-wider">Layanan Terkait</label>
                <div className="flex flex-wrap gap-3 pt-1">
                  {(Object.keys(SERVICE_TYPE_LABELS) as ServiceTypeSlug[]).map((st) => {
                    const checked = editingMenu.serviceTypes.includes(st);
                    return (
                      <label key={st} className="inline-flex items-center gap-1.5 text-xs">
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={(e) => {
                            const next = e.target.checked
                              ? [...editingMenu.serviceTypes, st]
                              : editingMenu.serviceTypes.filter((x) => x !== st);
                            setEditingMenu({
                              ...editingMenu,
                              serviceTypes: next.length > 0 ? next : [st],
                            });
                          }}
                        />
                        {SERVICE_TYPE_LABELS[st]}
                      </label>
                    );
                  })}
                </div>
              </div>
              <div className="sm:col-span-2">
                <AssetPathPicker
                  label="Foto Menu (Aset Lokal)"
                  value={editingMenu.imagePath}
                  onChange={(p) => setEditingMenu({ ...editingMenu, imagePath: p })}
                />
              </div>
              <div className="sm:col-span-2">
                <label className="mb-1 block text-xs font-semibold uppercase tracking-wider">Alt Text Gambar *</label>
                <input
                  type="text"
                  value={editingMenu.imageAlt}
                  onChange={(e) => setEditingMenu({ ...editingMenu, imageAlt: e.target.value })}
                  className="input-editorial"
                />
              </div>
              <div className="sm:col-span-2 flex flex-wrap gap-6">
                <label className="inline-flex items-center gap-2 text-sm">
                  <input
                    type="checkbox"
                    checked={editingMenu.isFeatured}
                    onChange={(e) => setEditingMenu({ ...editingMenu, isFeatured: e.target.checked })}
                  />
                  Tampilkan sebagai Menu Unggulan
                </label>
                <label className="inline-flex items-center gap-2 text-sm">
                  <input
                    type="checkbox"
                    checked={editingMenu.isActive}
                    onChange={(e) => setEditingMenu({ ...editingMenu, isActive: e.target.checked })}
                  />
                  Menu Aktif di Website
                </label>
              </div>
            </div>
            <div className="mt-6 flex justify-end gap-3 border-t border-[#EFE7DC] pt-4">
              <button type="button" onClick={() => setEditingMenu(null)} className="btn-secondary">
                Batal
              </button>
              <button type="button" onClick={handleSaveMenu} disabled={saving} className="btn-primary">
                {saving ? "Menyimpan..." : "Simpan Menu"}
              </button>
            </div>
          </div>
        </div>
      )}

      {editingCategory && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4" onClick={() => setEditingCategory(null)}>
          <div className="w-full max-w-md border border-[#C4A477] bg-white p-6" onClick={(e) => e.stopPropagation()}>
            <h2 className="font-editorial text-2xl text-[#32251F]">
              {editingCategory.id ? "Edit Kategori" : "Tambah Kategori"}
            </h2>
            <div className="mt-4 space-y-3">
              <div>
                <label className="mb-1 block text-xs font-semibold uppercase tracking-wider">Nama Kategori *</label>
                <input
                  type="text"
                  value={editingCategory.name}
                  onChange={(e) => setEditingCategory({ ...editingCategory, name: e.target.value })}
                  className="input-editorial"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold uppercase tracking-wider">Deskripsi</label>
                <textarea
                  rows={2}
                  value={editingCategory.description}
                  onChange={(e) => setEditingCategory({ ...editingCategory, description: e.target.value })}
                  className="input-editorial"
                />
              </div>
              <label className="inline-flex items-center gap-2 text-sm">
                <input
                  type="checkbox"
                  checked={editingCategory.isActive}
                  onChange={(e) => setEditingCategory({ ...editingCategory, isActive: e.target.checked })}
                />
                Aktif
              </label>
            </div>
            <div className="mt-5 flex justify-end gap-2">
              <button type="button" onClick={() => setEditingCategory(null)} className="btn-secondary">
                Batal
              </button>
              <button type="button" onClick={handleSaveCategory} disabled={saving} className="btn-primary">
                Simpan
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
