"use client";

import { useCallback, useEffect, useState } from "react";
import { Pencil, Plus, Trash2, X } from "lucide-react";
import type { FaqItem, GalleryItem, ServiceArea, Testimonial } from "@/lib/types";
import { formatCurrencyIDR } from "@/lib/utils";
import { AssetPathPicker } from "@/components/admin/AssetPathPicker";

type TabKey = "gallery" | "testimonial" | "faq" | "serviceArea";

export default function AdminContentPage() {
  const [tab, setTab] = useState<TabKey>("gallery");
  const [gallery, setGallery] = useState<GalleryItem[]>([]);
  const [testimonials, setTestimonials] = useState<Testimonial[]>([]);
  const [faqs, setFaqs] = useState<FaqItem[]>([]);
  const [areas, setAreas] = useState<ServiceArea[]>([]);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const [editGallery, setEditGallery] = useState<(Omit<GalleryItem, "id"> & { id?: string }) | null>(null);
  const [editTesti, setEditTesti] = useState<(Omit<Testimonial, "id"> & { id?: string }) | null>(null);
  const [editFaq, setEditFaq] = useState<(Omit<FaqItem, "id"> & { id?: string }) | null>(null);
  const [editArea, setEditArea] = useState<(Omit<ServiceArea, "id"> & { id?: string }) | null>(null);

  const load = useCallback(async () => {
    const res = await fetch("/api/admin/overview", { cache: "no-store" });
    const json = await res.json();
    if (res.ok && json.success) {
      setGallery(json.data.store.gallery);
      setTestimonials(json.data.store.testimonials);
      setFaqs(json.data.store.faqs);
      setAreas(json.data.store.serviceAreas);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const upsert = async (entity: TabKey, payload: unknown, close: () => void) => {
    setError(null);
    setFeedback(null);
    const res = await fetch("/api/admin/content", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ entity, payload }),
    });
    const json = await res.json();
    if (!res.ok || !json.success) {
      setError(json.message || "Gagal menyimpan konten.");
      return;
    }
    setFeedback("Perubahan konten berhasil disimpan.");
    close();
    await load();
  };

  const remove = async (entity: TabKey, id: string, label: string) => {
    if (!window.confirm(`Hapus "${label}"?`)) return;
    const res = await fetch(
      `/api/admin/content?entity=${encodeURIComponent(entity)}&id=${encodeURIComponent(id)}`,
      { method: "DELETE" }
    );
    if (res.ok) {
      setFeedback("Item dihapus.");
      await load();
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[#DFD4C5] pb-5">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#9F7F52]">
            MANAJEMEN KONTEN
          </p>
          <h1 className="mt-1 font-editorial text-4xl font-medium text-[#32251F]">
            Galeri, Testimoni, FAQ & Area Layanan
          </h1>
        </div>
        <button
          type="button"
          onClick={() => {
            if (tab === "gallery") setEditGallery({ title: "", category: "Wedding", caption: "", description: "", imagePath: "/images/gallery/banquet-setup.jpg", imageAlt: "Foto galeri", sortOrder: gallery.length + 1, isPublished: true });
            if (tab === "testimonial") setEditTesti({ displayName: "", eventType: "Wedding", reviewText: "", rating: 5, source: "Konfirmasi Klien", permissionConfirmed: false, isPublished: false, isDemoData: false });
            if (tab === "faq") setEditFaq({ question: "", answer: "", category: "Pemesanan", sortOrder: faqs.length + 1, isPublished: true });
            if (tab === "serviceArea") setEditArea({ region: "", deliveryFee: null, minOrder: null, conditions: "", isActive: true });
          }}
          className="btn-primary !py-2.5 text-xs"
        >
          <Plus className="h-4 w-4" />
          Tambah Item
        </button>
      </div>

      <div className="flex flex-wrap gap-2">
        {[
          { key: "gallery", label: `Galeri (${gallery.length})` },
          { key: "testimonial", label: `Testimoni (${testimonials.length})` },
          { key: "faq", label: `FAQ (${faqs.length})` },
          { key: "serviceArea", label: `Area Layanan (${areas.length})` },
        ].map((t) => (
          <button
            key={t.key}
            type="button"
            onClick={() => setTab(t.key as TabKey)}
            className={`border px-4 py-2 text-xs font-semibold uppercase tracking-[0.12em] ${
              tab === t.key ? "border-[#32251F] bg-[#32251F] text-[#F6F1E9]" : "border-[#DFD4C5] bg-white"
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {feedback && <div className="border border-[#6A9E74] bg-[#DCE8DE] px-4 py-3 text-sm text-[#1F4A2B]">{feedback}</div>}
      {error && <div className="border border-[#C98E88] bg-[#F1E1DF] px-4 py-3 text-sm text-[#7A2B26]">{error}</div>}

      {tab === "gallery" && (
        gallery.length === 0 ? (
          <div className="border border-dashed border-[#DFD4C5] bg-white p-12 text-center text-sm text-[#655C54]">
            Galeri masih kosong. Klik tombol <strong>+ Tambah Item</strong> di kanan atas untuk menambahkan foto dokumentasi acara.
          </div>
        ) : (
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {gallery.map((g) => (
              <div key={g.id} className="border border-[#DFD4C5] bg-white p-4">
                <p className="text-[10px] font-semibold uppercase tracking-wider text-[#9F7F52]">{g.category}</p>
                <p className="font-editorial text-xl text-[#32251F]">{g.title}</p>
                <p className="mt-1 text-xs text-[#655C54]">{g.caption}</p>
                <div className="mt-3 flex justify-between text-xs">
                  <span>{g.isPublished ? "Publik" : "Draft"}</span>
                  <div className="flex gap-2">
                    <button type="button" onClick={() => setEditGallery({ ...g })}><Pencil className="h-3.5 w-3.5" /></button>
                    <button type="button" onClick={() => remove("gallery", g.id, g.title)} className="text-[#7A2B26]"><Trash2 className="h-3.5 w-3.5" /></button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )
      )}

      {tab === "testimonial" && (
        <div className="grid gap-4 md:grid-cols-2">
          {testimonials.map((t) => (
            <div key={t.id} className="border border-[#DFD4C5] bg-white p-5">
              <p className="font-medium text-[#32251F]">{t.displayName}</p>
              <p className="text-xs text-[#9F7F52]">{t.eventType} {t.isDemoData ? "· Demo" : ""}</p>
              <p className="mt-2 text-sm text-[#655C54]">“{t.reviewText}”</p>
              <div className="mt-3 flex justify-between text-xs">
                <span>{t.permissionConfirmed ? "Izin Terkonfirmasi" : "Belum Ada Izin"} · {t.isPublished ? "Tayang" : "Disembunyikan"}</span>
                <div className="flex gap-2">
                  <button type="button" onClick={() => setEditTesti({ ...t })}><Pencil className="h-3.5 w-3.5" /></button>
                  <button type="button" onClick={() => remove("testimonial", t.id, t.displayName)} className="text-[#7A2B26]"><Trash2 className="h-3.5 w-3.5" /></button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {tab === "faq" && (
        <div className="space-y-3">
          {faqs.map((f) => (
            <div key={f.id} className="flex items-start justify-between gap-4 border border-[#DFD4C5] bg-white p-4">
              <div>
                <p className="text-[10px] font-semibold uppercase tracking-wider text-[#9F7F52]">{f.category}</p>
                <p className="font-medium text-[#32251F]">{f.question}</p>
                <p className="mt-1 text-xs text-[#655C54]">{f.answer}</p>
              </div>
              <div className="flex shrink-0 gap-2">
                <button type="button" onClick={() => setEditFaq({ ...f })}><Pencil className="h-3.5 w-3.5" /></button>
                <button type="button" onClick={() => remove("faq", f.id, f.question)} className="text-[#7A2B26]"><Trash2 className="h-3.5 w-3.5" /></button>
              </div>
            </div>
          ))}
        </div>
      )}

      {tab === "serviceArea" && (
        <div className="grid gap-4 md:grid-cols-2">
          {areas.map((a) => (
            <div key={a.id} className="border border-[#DFD4C5] bg-white p-5">
              <div className="flex items-start justify-between">
                <p className="font-editorial text-2xl text-[#32251F]">{a.region}</p>
                <div className="flex gap-2">
                  <button type="button" onClick={() => setEditArea({ ...a })}><Pencil className="h-3.5 w-3.5" /></button>
                  <button type="button" onClick={() => remove("serviceArea", a.id, a.region)} className="text-[#7A2B26]"><Trash2 className="h-3.5 w-3.5" /></button>
                </div>
              </div>
              <p className="mt-2 text-sm text-[#32251F]">
                Ongkir: {a.deliveryFee !== null ? formatCurrencyIDR(a.deliveryFee) : "Dikonfirmasi admin"} · Min. order: {a.minOrder !== null ? formatCurrencyIDR(a.minOrder) : "Dikonfirmasi admin"}
              </p>
              <p className="mt-1 text-xs text-[#655C54]">{a.conditions}</p>
            </div>
          ))}
        </div>
      )}

      {editGallery && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4" onClick={() => setEditGallery(null)}>
          <div className="w-full max-w-lg border border-[#C4A477] bg-white p-6 space-y-3" onClick={(e) => e.stopPropagation()}>
            <div className="flex justify-between"><h2 className="font-editorial text-2xl">Galeri</h2><button type="button" onClick={() => setEditGallery(null)}><X className="h-5 w-5" /></button></div>
            <input type="text" placeholder="Judul" value={editGallery.title} onChange={(e) => setEditGallery({ ...editGallery, title: e.target.value })} className="input-editorial" />
            <input type="text" placeholder="Kategori (Wedding / Corporate / Dessert)" value={editGallery.category} onChange={(e) => setEditGallery({ ...editGallery, category: e.target.value })} className="input-editorial" />
            <input type="text" placeholder="Caption singkat" value={editGallery.caption} onChange={(e) => setEditGallery({ ...editGallery, caption: e.target.value })} className="input-editorial" />
            <AssetPathPicker label="Foto Galeri" value={editGallery.imagePath} onChange={(p) => setEditGallery({ ...editGallery, imagePath: p })} />
            <input type="text" placeholder="Alt text" value={editGallery.imageAlt} onChange={(e) => setEditGallery({ ...editGallery, imageAlt: e.target.value })} className="input-editorial" />
            <label className="inline-flex items-center gap-2 text-sm"><input type="checkbox" checked={editGallery.isPublished} onChange={(e) => setEditGallery({ ...editGallery, isPublished: e.target.checked })} /> Publikasikan</label>
            <div className="flex justify-end gap-2 pt-2">
              <button type="button" onClick={() => setEditGallery(null)} className="btn-secondary">Batal</button>
              <button type="button" onClick={() => upsert("gallery", editGallery, () => setEditGallery(null))} className="btn-primary">Simpan</button>
            </div>
          </div>
        </div>
      )}

      {editTesti && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4" onClick={() => setEditTesti(null)}>
          <div className="w-full max-w-lg border border-[#C4A477] bg-white p-6 space-y-3" onClick={(e) => e.stopPropagation()}>
            <div className="flex justify-between"><h2 className="font-editorial text-2xl">Testimoni</h2><button type="button" onClick={() => setEditTesti(null)}><X className="h-5 w-5" /></button></div>
            <input type="text" placeholder="Nama tampilan" value={editTesti.displayName} onChange={(e) => setEditTesti({ ...editTesti, displayName: e.target.value })} className="input-editorial" />
            <input type="text" placeholder="Jenis acara" value={editTesti.eventType} onChange={(e) => setEditTesti({ ...editTesti, eventType: e.target.value })} className="input-editorial" />
            <textarea rows={3} placeholder="Isi ulasan" value={editTesti.reviewText} onChange={(e) => setEditTesti({ ...editTesti, reviewText: e.target.value })} className="input-editorial" />
            <div className="flex flex-col gap-2 text-sm">
              <label className="inline-flex items-center gap-2"><input type="checkbox" checked={editTesti.permissionConfirmed} onChange={(e) => setEditTesti({ ...editTesti, permissionConfirmed: e.target.checked })} /> Izin publikasi dari klien telah dikonfirmasi</label>
              <label className="inline-flex items-center gap-2"><input type="checkbox" checked={editTesti.isPublished} onChange={(e) => setEditTesti({ ...editTesti, isPublished: e.target.checked })} /> Tampilkan di website</label>
              <label className="inline-flex items-center gap-2"><input type="checkbox" checked={editTesti.isDemoData} onChange={(e) => setEditTesti({ ...editTesti, isDemoData: e.target.checked })} /> Tandai sebagai data demo</label>
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button type="button" onClick={() => setEditTesti(null)} className="btn-secondary">Batal</button>
              <button type="button" onClick={() => upsert("testimonial", editTesti, () => setEditTesti(null))} className="btn-primary">Simpan</button>
            </div>
          </div>
        </div>
      )}

      {editFaq && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4" onClick={() => setEditFaq(null)}>
          <div className="w-full max-w-lg border border-[#C4A477] bg-white p-6 space-y-3" onClick={(e) => e.stopPropagation()}>
            <div className="flex justify-between"><h2 className="font-editorial text-2xl">FAQ</h2><button type="button" onClick={() => setEditFaq(null)}><X className="h-5 w-5" /></button></div>
            <input type="text" placeholder="Kategori" value={editFaq.category} onChange={(e) => setEditFaq({ ...editFaq, category: e.target.value })} className="input-editorial" />
            <input type="text" placeholder="Pertanyaan" value={editFaq.question} onChange={(e) => setEditFaq({ ...editFaq, question: e.target.value })} className="input-editorial" />
            <textarea rows={3} placeholder="Jawaban" value={editFaq.answer} onChange={(e) => setEditFaq({ ...editFaq, answer: e.target.value })} className="input-editorial" />
            <label className="inline-flex items-center gap-2 text-sm"><input type="checkbox" checked={editFaq.isPublished} onChange={(e) => setEditFaq({ ...editFaq, isPublished: e.target.checked })} /> Publikasikan</label>
            <div className="flex justify-end gap-2 pt-2">
              <button type="button" onClick={() => setEditFaq(null)} className="btn-secondary">Batal</button>
              <button type="button" onClick={() => upsert("faq", editFaq, () => setEditFaq(null))} className="btn-primary">Simpan</button>
            </div>
          </div>
        </div>
      )}

      {editArea && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4" onClick={() => setEditArea(null)}>
          <div className="w-full max-w-lg border border-[#C4A477] bg-white p-6 space-y-3" onClick={(e) => e.stopPropagation()}>
            <div className="flex justify-between"><h2 className="font-editorial text-2xl">Area Layanan</h2><button type="button" onClick={() => setEditArea(null)}><X className="h-5 w-5" /></button></div>
            <input type="text" placeholder="Nama Wilayah" value={editArea.region} onChange={(e) => setEditArea({ ...editArea, region: e.target.value })} className="input-editorial" />
            <input type="number" placeholder="Biaya kirim (kosongkan jika dikonfirmasi admin)" value={editArea.deliveryFee ?? ""} onChange={(e) => setEditArea({ ...editArea, deliveryFee: e.target.value === "" ? null : Number(e.target.value) })} className="input-editorial" />
            <input type="number" placeholder="Minimum order (kosongkan jika dikonfirmasi admin)" value={editArea.minOrder ?? ""} onChange={(e) => setEditArea({ ...editArea, minOrder: e.target.value === "" ? null : Number(e.target.value) })} className="input-editorial" />
            <textarea rows={2} placeholder="Ketentuan" value={editArea.conditions} onChange={(e) => setEditArea({ ...editArea, conditions: e.target.value })} className="input-editorial" />
            <label className="inline-flex items-center gap-2 text-sm"><input type="checkbox" checked={editArea.isActive} onChange={(e) => setEditArea({ ...editArea, isActive: e.target.checked })} /> Aktif</label>
            <div className="flex justify-end gap-2 pt-2">
              <button type="button" onClick={() => setEditArea(null)} className="btn-secondary">Batal</button>
              <button type="button" onClick={() => upsert("serviceArea", editArea, () => setEditArea(null))} className="btn-primary">Simpan</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
