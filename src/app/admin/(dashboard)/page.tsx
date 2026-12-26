"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { ArrowRight, RotateCcw } from "lucide-react";
import { INQUIRY_STATUS_META, SERVICE_TYPE_LABELS } from "@/lib/constants";
import type { Inquiry } from "@/lib/types";
import { formatCurrencyIDR, formatDateID } from "@/lib/utils";

interface OverviewData {
  backend: "local" | "sheets";
  stats: {
    totalInquiries: number;
    statusCounts: Record<string, number>;
    activeMenus: number;
    totalMenus: number;
    activePackages: number;
    activeAreas: number;
    publishedGallery: number;
    publishedFaqs: number;
    publishedTestimonials: number;
  };
  recentInquiries: Inquiry[];
}

export default function AdminOverviewPage() {
  const [data, setData] = useState<OverviewData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [resetting, setResetting] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/admin/overview", { cache: "no-store" });
      const json = await res.json();
      if (!res.ok || !json.success) {
        setError(json.message || "Gagal memuat ringkasan.");
        return;
      }
      setData(json.data);
    } catch {
      setError("Gagal terhubung ke server.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const handleResetDemo = async () => {
    const ok = window.confirm(
      "Reset seluruh data demo kembali ke data awal? Perubahan menu, pengaturan, dan inquiry lokal akan dihapus."
    );
    if (!ok) return;
    setResetting(true);
    setFeedback(null);
    try {
      const res = await fetch("/api/admin/reset-demo", { method: "POST" });
      const json = await res.json();
      if (!res.ok || !json.success) {
        setError(json.message || "Gagal mereset data.");
        return;
      }
      setFeedback("Data demo berhasil dikembalikan ke kondisi awal.");
      await load();
    } finally {
      setResetting(false);
    }
  };

  if (loading) {
    return (
      <div className="space-y-4">
        <div className="h-10 w-64 animate-pulse bg-[#EFE7DC]" />
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="h-28 animate-pulse border border-[#DFD4C5] bg-white" />
          ))}
        </div>
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="border border-[#C98E88] bg-[#F1E1DF] p-6 text-sm text-[#7A2B26]">
        {error || "Data tidak tersedia."}
      </div>
    );
  }

  const statCards = [
    { label: "Total Inquiry Masuk", value: data.stats.totalInquiries, sub: `${data.stats.statusCounts.NEW || 0} berstatus NEW` },
    { label: "Menu Aktif", value: data.stats.activeMenus, sub: `dari ${data.stats.totalMenus} total item` },
    { label: "Paket Aktif", value: data.stats.activePackages, sub: "Siap dibandingkan" },
    { label: "Area Layanan", value: data.stats.activeAreas, sub: `${data.stats.publishedGallery} foto galeri` },
  ];

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[#DFD4C5] pb-5">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#9F7F52]">
            RINGKASAN OPERASIONAL (DATA REAL)
          </p>
          <h1 className="mt-1 font-editorial text-4xl font-medium text-[#32251F]">
            Dashboard Admin
          </h1>
        </div>
        {data.backend === "local" && (
          <button
            type="button"
            onClick={handleResetDemo}
            disabled={resetting}
            className="btn-secondary !px-4 !py-2 text-xs"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            {resetting ? "Mereset..." : "Reset Data Demo"}
          </button>
        )}
      </div>

      {feedback && (
        <div className="border border-[#6A9E74] bg-[#DCE8DE] px-4 py-3 text-sm text-[#1F4A2B]">
          {feedback}
        </div>
      )}

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {statCards.map((c) => (
          <div key={c.label} className="border border-[#DFD4C5] bg-white p-5">
            <p className="text-xs font-medium uppercase tracking-[0.12em] text-[#655C54]">
              {c.label}
            </p>
            <p className="mt-2 font-editorial text-4xl font-semibold text-[#32251F]">
              {c.value}
            </p>
            <p className="mt-1 text-xs text-[#655C54]">{c.sub}</p>
          </div>
        ))}
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <Link href="/admin/settings" className="editorial-card p-5">
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#9F7F52]">
            Ubah Identitas Demo
          </p>
          <p className="mt-1.5 font-editorial text-2xl text-[#32251F]">
            Nama Brand & Kontak
          </p>
          <p className="mt-1 text-xs text-[#655C54]">
            Edit nama catering, WhatsApp, email, alamat, headline, & banner demo.
          </p>
        </Link>
        <Link href="/admin/menu" className="editorial-card p-5">
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#9F7F52]">
            Kelola Katalog
          </p>
          <p className="mt-1.5 font-editorial text-2xl text-[#32251F]">
            Menu & Harga
          </p>
          <p className="mt-1 text-xs text-[#655C54]">
            Tambah, ubah, nonaktifkan menu, harga, basis harga, & minimum order.
          </p>
        </Link>
        <Link href="/admin/content" className="editorial-card p-5">
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#9F7F52]">
            Konten Publik
          </p>
          <p className="mt-1.5 font-editorial text-2xl text-[#32251F]">
            Galeri, FAQ & Area
          </p>
          <p className="mt-1 text-xs text-[#655C54]">
            Atur portofolio, testimoni dengan status izin, FAQ, & wilayah kirim.
          </p>
        </Link>
      </div>

      <section className="border border-[#DFD4C5] bg-white">
        <div className="flex items-center justify-between border-b border-[#EFE7DC] px-6 py-4">
          <h2 className="font-editorial text-2xl font-medium text-[#32251F]">
            Inquiry Terbaru
          </h2>
          <Link
            href="/admin/inquiries"
            className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.14em] text-[#9F7F52] hover:underline"
          >
            Kelola Semua
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        {data.recentInquiries.length === 0 ? (
          <div className="px-6 py-12 text-center text-sm text-[#655C54]">
            Belum ada inquiry yang masuk. Coba kirim satu permintaan dari{" "}
            <Link href="/inquiry" className="font-medium text-[#32251F] underline">
              Inquiry Builder
            </Link>{" "}
            untuk menguji alur lengkap.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[640px] border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-[#EFE7DC] bg-[#FBF9F6] text-xs uppercase tracking-[0.12em] text-[#655C54]">
                  <th className="px-5 py-3">ID</th>
                  <th className="px-5 py-3">Pelanggan</th>
                  <th className="px-5 py-3">Acara</th>
                  <th className="px-5 py-3">Tanggal</th>
                  <th className="px-5 py-3">Estimasi</th>
                  <th className="px-5 py-3">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EFE7DC]">
                {data.recentInquiries.map((inq) => (
                  <tr key={inq.id}>
                    <td className="px-5 py-3.5 font-mono text-xs text-[#655C54]">{inq.id}</td>
                    <td className="px-5 py-3.5 font-medium text-[#32251F]">{inq.customerName}</td>
                    <td className="px-5 py-3.5 text-[#655C54]">
                      {SERVICE_TYPE_LABELS[inq.eventType]}
                    </td>
                    <td className="px-5 py-3.5 text-[#655C54]">{formatDateID(inq.eventDate)}</td>
                    <td className="px-5 py-3.5 font-medium text-[#32251F]">
                      {inq.items.length === 0
                        ? "Konsultasi"
                        : inq.hasUnpricedItems || inq.estimateTotal === null
                          ? "Konfirmasi"
                          : formatCurrencyIDR(inq.estimateTotal)}
                    </td>
                    <td className="px-5 py-3.5">
                      <span
                        className={`inline-block border px-2.5 py-0.5 text-[11px] font-medium ${INQUIRY_STATUS_META[inq.status].badgeClass}`}
                      >
                        {INQUIRY_STATUS_META[inq.status].label}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
