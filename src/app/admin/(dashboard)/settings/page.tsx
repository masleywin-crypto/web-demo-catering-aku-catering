"use client";

import { useEffect, useState, type FormEvent } from "react";
import { Save } from "lucide-react";
import type { BusinessSettings } from "@/lib/types";
import { AssetPathPicker } from "@/components/admin/AssetPathPicker";

export default function AdminSettingsPage() {
  const [form, setForm] = useState<BusinessSettings | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetch("/api/admin/overview", { cache: "no-store" })
      .then((r) => r.json())
      .then((json) => {
        if (json?.success) setForm(json.data.store.settings);
        else setError(json?.message || "Gagal memuat pengaturan.");
      })
      .finally(() => setLoading(false));
  }, []);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!form) return;
    setSaving(true);
    setFeedback(null);
    setError(null);
    try {
      const res = await fetch("/api/admin/settings", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const json = await res.json();
      if (!res.ok || !json.success) {
        setError(json.message || "Gagal menyimpan pengaturan.");
        return;
      }
      setForm(json.data);
      setFeedback("Pengaturan bisnis berhasil disimpan! Perubahan langsung tampil di website publik.");
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return <div className="h-64 animate-pulse border border-[#DFD4C5] bg-white" />;
  }
  if (!form) {
    return <div className="border border-[#C98E88] bg-[#F1E1DF] p-6 text-sm text-[#7A2B26]">{error || "Data tidak ditemukan."}</div>;
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-8">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[#DFD4C5] pb-5">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#9F7F52]">
            IDENTITAS & KONFIGURASI
          </p>
          <h1 className="mt-1 font-editorial text-4xl font-medium text-[#32251F]">
            Pengaturan Bisnis
          </h1>
          <p className="mt-1 text-sm text-[#655C54]">
            Ubah nama brand, nomor WhatsApp, alamat, headline, biaya, & kebijakan demo dari satu tempat.
          </p>
        </div>
        <button type="submit" disabled={saving} className="btn-primary">
          <Save className="h-4 w-4" />
          {saving ? "Menyimpan..." : "Simpan Pengaturan"}
        </button>
      </div>

      {feedback && <div className="border border-[#6A9E74] bg-[#DCE8DE] px-4 py-3 text-sm text-[#1F4A2B]">{feedback}</div>}
      {error && <div className="border border-[#C98E88] bg-[#F1E1DF] px-4 py-3 text-sm text-[#7A2B26]">{error}</div>}

      <section className="space-y-4 border border-[#DFD4C5] bg-white p-6">
        <h2 className="font-editorial text-2xl text-[#32251F]">Identitas Brand</h2>
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1 block text-xs font-semibold uppercase tracking-wider">Nama Brand *</label>
            <input type="text" required value={form.brandName} onChange={(e) => setForm({ ...form, brandName: e.target.value })} className="input-editorial" />
            <p className="mt-1 text-[11px] text-[#655C54]">
              Saat disimpan, nama brand baru otomatis disesuaikan di header, footer, halaman About, FAQ, legal, dan pesan WhatsApp.
            </p>
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold uppercase tracking-wider">Tagline *</label>
            <input type="text" required value={form.tagline} onChange={(e) => setForm({ ...form, tagline: e.target.value })} className="input-editorial" />
          </div>
          <div className="sm:col-span-2">
            <label className="mb-1 block text-xs font-semibold uppercase tracking-wider">Subjudul Editorial</label>
            <input type="text" value={form.editorialSubtitle} onChange={(e) => setForm({ ...form, editorialSubtitle: e.target.value })} className="input-editorial" />
          </div>
          <div className="sm:col-span-2">
            <AssetPathPicker label="Logo Brand" value={form.logoPath} onChange={(p) => setForm({ ...form, logoPath: p })} />
          </div>
        </div>
      </section>

      <section className="space-y-4 border border-[#DFD4C5] bg-white p-6">
        <h2 className="font-editorial text-2xl text-[#32251F]">Kontak & Lokasi Publik</h2>
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1 block text-xs font-semibold uppercase tracking-wider">Nomor WhatsApp (Format 628...) *</label>
            <input type="text" required value={form.whatsappNumber} onChange={(e) => setForm({ ...form, whatsappNumber: e.target.value })} className="input-editorial" />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold uppercase tracking-wider">Telepon Tampilan *</label>
            <input type="text" required value={form.phoneDisplay} onChange={(e) => setForm({ ...form, phoneDisplay: e.target.value })} className="input-editorial" />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold uppercase tracking-wider">Email *</label>
            <input type="email" required value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} className="input-editorial" />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold uppercase tracking-wider">Instagram</label>
            <input type="text" value={form.instagramHandle} onChange={(e) => setForm({ ...form, instagramHandle: e.target.value })} className="input-editorial" />
          </div>
          <div className="sm:col-span-2">
            <label className="mb-1 block text-xs font-semibold uppercase tracking-wider">Alamat Lengkap *</label>
            <input type="text" required value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} className="input-editorial" />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold uppercase tracking-wider">Jam Operasional *</label>
            <input type="text" required value={form.operatingHours} onChange={(e) => setForm({ ...form, operatingHours: e.target.value })} className="input-editorial" />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold uppercase tracking-wider">Label Area Peta</label>
            <input type="text" value={form.mapsEmbedLabel} onChange={(e) => setForm({ ...form, mapsEmbedLabel: e.target.value })} className="input-editorial" />
          </div>
        </div>
      </section>

      <section className="space-y-4 border border-[#DFD4C5] bg-white p-6">
        <h2 className="font-editorial text-2xl text-[#32251F]">Teks Hero & Profil</h2>
        <div className="space-y-4">
          <div>
            <label className="mb-1 block text-xs font-semibold uppercase tracking-wider">Headline Hero *</label>
            <input type="text" required value={form.heroHeadline} onChange={(e) => setForm({ ...form, heroHeadline: e.target.value })} className="input-editorial" />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold uppercase tracking-wider">Subheadline Hero *</label>
            <textarea rows={2} required value={form.heroSubheadline} onChange={(e) => setForm({ ...form, heroSubheadline: e.target.value })} className="input-editorial" />
          </div>
          <AssetPathPicker label="Foto Hero" value={form.heroImagePath} onChange={(p) => setForm({ ...form, heroImagePath: p })} />
          <div>
            <label className="mb-1 block text-xs font-semibold uppercase tracking-wider">Judul Halaman About</label>
            <input type="text" value={form.aboutHeadline} onChange={(e) => setForm({ ...form, aboutHeadline: e.target.value })} className="input-editorial" />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold uppercase tracking-wider">Cerita Brand (About — pisahkan paragraf dengan Enter 2x)</label>
            <textarea rows={5} value={form.aboutStory} onChange={(e) => setForm({ ...form, aboutStory: e.target.value })} className="input-editorial" />
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-semibold uppercase tracking-wider">Visi Brand</label>
              <textarea rows={3} value={form.aboutVision} onChange={(e) => setForm({ ...form, aboutVision: e.target.value })} className="input-editorial" />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold uppercase tracking-wider">Misi Brand (pisahkan poin dengan titik koma ;)</label>
              <textarea rows={3} value={form.aboutMission} onChange={(e) => setForm({ ...form, aboutMission: e.target.value })} className="input-editorial" />
            </div>
          </div>
          <AssetPathPicker label="Foto Halaman About" value={form.aboutImagePath} onChange={(p) => setForm({ ...form, aboutImagePath: p })} />
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-semibold uppercase tracking-wider">Headline CTA Bawah</label>
              <input type="text" value={form.ctaHeadline} onChange={(e) => setForm({ ...form, ctaHeadline: e.target.value })} className="input-editorial" />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold uppercase tracking-wider">Subheadline CTA Bawah</label>
              <input type="text" value={form.ctaSubheadline} onChange={(e) => setForm({ ...form, ctaSubheadline: e.target.value })} className="input-editorial" />
            </div>
          </div>
        </div>
      </section>

      <section className="space-y-4 border border-[#DFD4C5] bg-white p-6">
        <h2 className="font-editorial text-2xl text-[#32251F]">Aturan Biaya & Banner Demo</h2>
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1 block text-xs font-semibold uppercase tracking-wider">Service Charge (%)</label>
            <input type="number" min={0} max={50} step={0.5} value={form.serviceChargePercent} onChange={(e) => setForm({ ...form, serviceChargePercent: Number(e.target.value) || 0 })} className="input-editorial" />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold uppercase tracking-wider">Pajak (%)</label>
            <input type="number" min={0} max={30} step={0.5} value={form.taxPercent} onChange={(e) => setForm({ ...form, taxPercent: Number(e.target.value) || 0 })} className="input-editorial" />
          </div>
          <div className="sm:col-span-2">
            <label className="mb-1 block text-xs font-semibold uppercase tracking-wider">Catatan Biaya Pengiriman</label>
            <textarea rows={2} value={form.deliveryFeeNote} onChange={(e) => setForm({ ...form, deliveryFeeNote: e.target.value })} className="input-editorial" />
          </div>
          <div className="sm:col-span-2">
            <label className="mb-1 block text-xs font-semibold uppercase tracking-wider">Kebijakan Pembayaran</label>
            <textarea rows={2} value={form.paymentPolicy} onChange={(e) => setForm({ ...form, paymentPolicy: e.target.value })} className="input-editorial" />
          </div>
          <div className="sm:col-span-2">
            <label className="mb-1 block text-xs font-semibold uppercase tracking-wider">Kebijakan Perubahan & Pembatalan</label>
            <textarea rows={2} value={form.cancellationPolicy} onChange={(e) => setForm({ ...form, cancellationPolicy: e.target.value })} className="input-editorial" />
          </div>
          <div className="sm:col-span-2">
            <label className="mb-1 block text-xs font-semibold uppercase tracking-wider">Pengantar Kebijakan Privasi</label>
            <textarea rows={2} value={form.privacyIntro} onChange={(e) => setForm({ ...form, privacyIntro: e.target.value })} className="input-editorial" />
          </div>
          <div className="sm:col-span-2">
            <label className="mb-1 block text-xs font-semibold uppercase tracking-wider">Pengantar Syarat & Ketentuan</label>
            <textarea rows={2} value={form.termsIntro} onChange={(e) => setForm({ ...form, termsIntro: e.target.value })} className="input-editorial" />
          </div>
          <div className="sm:col-span-2 space-y-2 border-t border-[#EFE7DC] pt-4">
            <label className="inline-flex items-center gap-2 text-sm font-medium">
              <input type="checkbox" checked={form.showDemoBanner} onChange={(e) => setForm({ ...form, showDemoBanner: e.target.checked })} />
              Tampilkan pita informasi Mode Demo di bagian atas website
            </label>
            <input type="text" value={form.demoBannerText} onChange={(e) => setForm({ ...form, demoBannerText: e.target.value })} className="input-editorial text-sm" />
          </div>
        </div>
      </section>
    </form>
  );
}
