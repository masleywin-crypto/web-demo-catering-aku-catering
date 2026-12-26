"use client";

import { useCallback, useEffect, useState } from "react";
import { Pencil, Plus, Trash2, X } from "lucide-react";
import { PRICE_UNIT_LABELS, SERVICE_TYPE_LABELS } from "@/lib/constants";
import type { CateringPackage, MenuItem, PackageItem, PriceUnit, ServiceTypeSlug } from "@/lib/types";
import { formatCurrencyIDR } from "@/lib/utils";
import { AssetPathPicker } from "@/components/admin/AssetPathPicker";

interface EditablePackage extends Omit<CateringPackage, "id" | "slug" | "items"> {
  id?: string;
  slug?: string;
  items: Omit<PackageItem, "id" | "packageId">[];
}

export default function AdminPackagesPage() {
  const [packages, setPackages] = useState<CateringPackage[]>([]);
  const [packageItems, setPackageItems] = useState<PackageItem[]>([]);
  const [menuItems, setMenuItems] = useState<MenuItem[]>([]);
  const [editing, setEditing] = useState<EditablePackage | null>(null);
  const [servicesText, setServicesText] = useState("");
  const [priceBlank, setPriceBlank] = useState(false);
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    const res = await fetch("/api/admin/overview", { cache: "no-store" });
    const json = await res.json();
    if (res.ok && json.success) {
      setPackages(json.data.store.packages);
      setPackageItems(json.data.store.packageItems);
      setMenuItems(json.data.store.menuItems);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const openNew = () => {
    setEditing({
      name: "",
      serviceType: "wedding",
      description: "",
      price: 100000,
      priceUnit: "per_pax",
      minGuests: 50,
      includedServices: [],
      limitations: "",
      imagePath: "/images/packages/wedding-royal.jpg",
      imageAlt: "Foto paket catering",
      isFeatured: false,
      isActive: true,
      sortOrder: packages.length + 1,
      items: [],
    });
    setServicesText("");
    setPriceBlank(false);
  };

  const openEdit = (pkg: CateringPackage) => {
    const items = packageItems
      .filter((pi) => pi.packageId === pkg.id)
      .map((pi) => ({
        menuItemId: pi.menuItemId,
        quantity: pi.quantity,
        labelOverride: pi.labelOverride,
        isOptional: pi.isOptional,
      }));
    setEditing({ ...pkg, items });
    setServicesText(pkg.includedServices.join("\n"));
    setPriceBlank(pkg.price === null);
  };

  const handleSave = async () => {
    if (!editing) return;
    setSaving(true);
    setError(null);
    setFeedback(null);
    try {
      const payload = {
        ...editing,
        price: priceBlank ? null : Number(editing.price ?? 0),
        includedServices: servicesText
          .split("\n")
          .map((s) => s.trim())
          .filter(Boolean),
      };
      const res = await fetch("/api/admin/packages", {
        method: editing.id ? "PUT" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const json = await res.json();
      if (!res.ok || !json.success) {
        setError(json.message || "Gagal menyimpan paket.");
        return;
      }
      setFeedback("Paket berhasil disimpan.");
      setEditing(null);
      await load();
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: string, name: string) => {
    if (!window.confirm(`Hapus paket "${name}"?`)) return;
    const res = await fetch(`/api/admin/packages?id=${encodeURIComponent(id)}`, { method: "DELETE" });
    if (res.ok) {
      setFeedback("Paket dihapus.");
      await load();
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[#DFD4C5] pb-5">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#9F7F52]">
            PAKET & KOMPOSISI
          </p>
          <h1 className="mt-1 font-editorial text-4xl font-medium text-[#32251F]">
            Paket Catering
          </h1>
        </div>
        <button type="button" onClick={openNew} className="btn-primary !py-2.5 text-xs">
          <Plus className="h-4 w-4" />
          Tambah Paket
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

      <div className="grid gap-5 md:grid-cols-2">
        {packages.map((pkg) => (
          <div key={pkg.id} className="border border-[#DFD4C5] bg-white p-6">
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-[#9F7F52]">
                  {SERVICE_TYPE_LABELS[pkg.serviceType]} · {pkg.isActive ? "Aktif" : "Nonaktif"}
                </p>
                <h2 className="mt-1 font-editorial text-2xl text-[#32251F]">{pkg.name}</h2>
              </div>
              <div className="flex gap-1.5">
                <button type="button" onClick={() => openEdit(pkg)} className="border border-[#DFD4C5] p-2 hover:border-[#C4A477]">
                  <Pencil className="h-3.5 w-3.5" />
                </button>
                <button type="button" onClick={() => handleDelete(pkg.id, pkg.name)} className="border border-[#DFD4C5] p-2 text-[#7A2B26] hover:border-[#C98E88]">
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
            <p className="mt-2 text-sm text-[#655C54]">{pkg.description}</p>
            <p className="mt-3 font-semibold text-[#32251F]">
              {pkg.price !== null ? `${formatCurrencyIDR(pkg.price)} ${PRICE_UNIT_LABELS[pkg.priceUnit]}` : "Hubungi Kami"} · Min. {pkg.minGuests} pax
            </p>
            <p className="mt-1 text-xs text-[#655C54]">
              {packageItems.filter((pi) => pi.packageId === pkg.id).length} item komposisi · {pkg.includedServices.length} layanan termasuk
            </p>
          </div>
        ))}
      </div>

      {editing && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4" onClick={() => setEditing(null)}>
          <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto border border-[#C4A477] bg-white p-6" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between border-b border-[#EFE7DC] pb-3">
              <h2 className="font-editorial text-3xl text-[#32251F]">
                {editing.id ? "Edit Paket" : "Tambah Paket Baru"}
              </h2>
              <button type="button" onClick={() => setEditing(null)}>
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <label className="mb-1 block text-xs font-semibold uppercase tracking-wider">Nama Paket *</label>
                <input type="text" value={editing.name} onChange={(e) => setEditing({ ...editing, name: e.target.value })} className="input-editorial" />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold uppercase tracking-wider">Jenis Layanan</label>
                <select value={editing.serviceType} onChange={(e) => setEditing({ ...editing, serviceType: e.target.value as ServiceTypeSlug })} className="input-editorial">
                  {(Object.keys(SERVICE_TYPE_LABELS) as ServiceTypeSlug[]).map((k) => (
                    <option key={k} value={k}>{SERVICE_TYPE_LABELS[k]}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold uppercase tracking-wider">Minimum Tamu</label>
                <input type="number" min={1} value={editing.minGuests} onChange={(e) => setEditing({ ...editing, minGuests: Math.max(1, Number(e.target.value) || 1) })} className="input-editorial" />
              </div>
              <div>
                <label className="mb-1 flex items-center gap-2 text-xs font-semibold uppercase tracking-wider">
                  <input type="checkbox" checked={priceBlank} onChange={(e) => setPriceBlank(e.target.checked)} />
                  Tanpa Harga (Hubungi Kami)
                </label>
                {!priceBlank && (
                  <input type="number" min={0} value={editing.price ?? 0} onChange={(e) => setEditing({ ...editing, price: Number(e.target.value) || 0 })} className="input-editorial" />
                )}
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold uppercase tracking-wider">Basis Harga</label>
                <select value={editing.priceUnit} onChange={(e) => setEditing({ ...editing, priceUnit: e.target.value as PriceUnit })} className="input-editorial">
                  {(Object.keys(PRICE_UNIT_LABELS) as PriceUnit[]).map((k) => (
                    <option key={k} value={k}>{PRICE_UNIT_LABELS[k]}</option>
                  ))}
                </select>
              </div>
              <div className="sm:col-span-2">
                <label className="mb-1 block text-xs font-semibold uppercase tracking-wider">Deskripsi *</label>
                <textarea rows={2} value={editing.description} onChange={(e) => setEditing({ ...editing, description: e.target.value })} className="input-editorial" />
              </div>
              <div className="sm:col-span-2">
                <label className="mb-1 block text-xs font-semibold uppercase tracking-wider">Layanan Termasuk (1 baris per poin)</label>
                <textarea rows={3} value={servicesText} onChange={(e) => setServicesText(e.target.value)} className="input-editorial" />
              </div>
              <div className="sm:col-span-2">
                <label className="mb-1 block text-xs font-semibold uppercase tracking-wider">Batasan / Catatan</label>
                <input type="text" value={editing.limitations} onChange={(e) => setEditing({ ...editing, limitations: e.target.value })} className="input-editorial" />
              </div>
              <div className="sm:col-span-2 space-y-2 border border-[#DFD4C5] bg-[#FBF9F6] p-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold uppercase tracking-wider">Komposisi Menu</span>
                  <button
                    type="button"
                    onClick={() => {
                      if (menuItems.length === 0) return;
                      setEditing({
                        ...editing,
                        items: [
                          ...editing.items,
                          { menuItemId: menuItems[0].id, quantity: 1, labelOverride: "", isOptional: false },
                        ],
                      });
                    }}
                    className="text-xs font-semibold text-[#9F7F52] hover:underline"
                  >
                    + Tambah Item
                  </button>
                </div>
                {editing.items.map((pi, idx) => (
                  <div key={idx} className="grid grid-cols-12 items-center gap-2">
                    <select
                      value={pi.menuItemId}
                      onChange={(e) => {
                        const next = [...editing.items];
                        next[idx] = { ...pi, menuItemId: e.target.value };
                        setEditing({ ...editing, items: next });
                      }}
                      className="input-editorial col-span-6 !py-1.5 text-xs"
                    >
                      {menuItems.map((m) => (
                        <option key={m.id} value={m.id}>{m.name}</option>
                      ))}
                    </select>
                    <label className="col-span-4 flex items-center gap-1 text-xs">
                      <input
                        type="checkbox"
                        checked={pi.isOptional}
                        onChange={(e) => {
                          const next = [...editing.items];
                          next[idx] = { ...pi, isOptional: e.target.checked };
                          setEditing({ ...editing, items: next });
                        }}
                      />
                      Opsional
                    </label>
                    <button
                      type="button"
                      onClick={() => setEditing({ ...editing, items: editing.items.filter((_, i) => i !== idx) })}
                      className="col-span-2 text-right text-xs text-[#7A2B26]"
                    >
                      Hapus
                    </button>
                  </div>
                ))}
              </div>
              <div className="sm:col-span-2">
                <AssetPathPicker
                  label="Foto Paket (Aset Lokal)"
                  value={editing.imagePath}
                  onChange={(p) => setEditing({ ...editing, imagePath: p })}
                />
              </div>
              <div className="sm:col-span-2 flex gap-5">
                <label className="inline-flex items-center gap-2 text-sm">
                  <input type="checkbox" checked={editing.isFeatured} onChange={(e) => setEditing({ ...editing, isFeatured: e.target.checked })} />
                  Paket Unggulan
                </label>
                <label className="inline-flex items-center gap-2 text-sm">
                  <input type="checkbox" checked={editing.isActive} onChange={(e) => setEditing({ ...editing, isActive: e.target.checked })} />
                  Aktif
                </label>
              </div>
            </div>
            <div className="mt-6 flex justify-end gap-2 border-t border-[#EFE7DC] pt-4">
              <button type="button" onClick={() => setEditing(null)} className="btn-secondary">Batal</button>
              <button type="button" onClick={handleSave} disabled={saving} className="btn-primary">
                {saving ? "Menyimpan..." : "Simpan Paket"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
