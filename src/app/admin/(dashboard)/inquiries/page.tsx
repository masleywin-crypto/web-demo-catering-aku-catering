"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { MessageCircle, X } from "lucide-react";
import {
  INQUIRY_STATUS_META,
  INQUIRY_STATUS_ORDER,
  PRICE_UNIT_LABELS,
  SERVICE_TYPE_LABELS,
} from "@/lib/constants";
import { normalizeIndonesianPhone } from "@/lib/pricing";
import type { BusinessSettings, Inquiry, InquiryStatus } from "@/lib/types";
import { formatCurrencyIDR, formatDateID } from "@/lib/utils";

export default function AdminInquiriesPage() {
  const [inquiries, setInquiries] = useState<Inquiry[]>([]);
  const [settings, setSettings] = useState<BusinessSettings | null>(null);
  const [statusFilter, setStatusFilter] = useState<InquiryStatus | "ALL">("ALL");
  const [selected, setSelected] = useState<Inquiry | null>(null);
  const [editStatus, setEditStatus] = useState<InquiryStatus>("NEW");
  const [editNotes, setEditNotes] = useState("");
  const [saving, setSaving] = useState(false);
  const [loading, setLoading] = useState(true);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/admin/inquiries", { cache: "no-store" });
      const json = await res.json();
      if (!res.ok || !json.success) {
        setError(json.message || "Gagal memuat inquiry.");
        return;
      }
      setInquiries(json.data.inquiries);
      setSettings(json.data.settings);
    } catch {
      setError("Koneksi gagal.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const filtered = useMemo(() => {
    if (statusFilter === "ALL") return inquiries;
    return inquiries.filter((i) => i.status === statusFilter);
  }, [inquiries, statusFilter]);

  const openDetail = (inq: Inquiry) => {
    setSelected(inq);
    setEditStatus(inq.status);
    setEditNotes(inq.internalNotes || "");
    setFeedback(null);
  };

  const handleSave = async () => {
    if (!selected) return;
    setSaving(true);
    setFeedback(null);
    setError(null);
    try {
      const res = await fetch("/api/admin/inquiries", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id: selected.id,
          status: editStatus,
          internalNotes: editNotes,
        }),
      });
      const json = await res.json();
      if (!res.ok || !json.success) {
        setError(json.message || "Gagal memperbarui inquiry.");
        return;
      }
      setInquiries((prev) => prev.map((i) => (i.id === selected.id ? json.data : i)));
      setSelected(json.data);
      setFeedback("Status & catatan internal tersimpan.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="border-b border-[#DFD4C5] pb-5">
        <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#9F7F52]">
          MANAJEMEN LEADS
        </p>
        <h1 className="mt-1 font-editorial text-4xl font-medium text-[#32251F]">
          Inquiry Masuk
        </h1>
      </div>

      {error && (
        <div className="border border-[#C98E88] bg-[#F1E1DF] px-4 py-3 text-sm text-[#7A2B26]">
          {error}
        </div>
      )}

      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => setStatusFilter("ALL")}
          className={`border px-3 py-1.5 text-xs font-medium ${
            statusFilter === "ALL"
              ? "border-[#32251F] bg-[#32251F] text-[#F6F1E9]"
              : "border-[#DFD4C5] bg-white text-[#32251F]"
          }`}
        >
          Semua ({inquiries.length})
        </button>
        {INQUIRY_STATUS_ORDER.map((st) => {
          const count = inquiries.filter((i) => i.status === st).length;
          return (
            <button
              key={st}
              type="button"
              onClick={() => setStatusFilter(st)}
              className={`border px-3 py-1.5 text-xs font-medium ${
                statusFilter === st
                  ? "border-[#32251F] bg-[#32251F] text-[#F6F1E9]"
                  : "border-[#DFD4C5] bg-white text-[#32251F]"
              }`}
            >
              {INQUIRY_STATUS_META[st].label} ({count})
            </button>
          );
        })}
      </div>

      {loading ? (
        <div className="h-48 animate-pulse border border-[#DFD4C5] bg-white" />
      ) : filtered.length === 0 ? (
        <div className="border border-[#DFD4C5] bg-white p-12 text-center text-sm text-[#655C54]">
          Belum ada inquiry dengan filter ini.
        </div>
      ) : (
        <div className="overflow-x-auto border border-[#DFD4C5] bg-white">
          <table className="w-full min-w-[740px] border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-[#DFD4C5] bg-[#EFE7DC] text-xs uppercase tracking-[0.12em] text-[#32251F]">
                <th className="px-4 py-3">ID & Waktu</th>
                <th className="px-4 py-3">Pelanggan</th>
                <th className="px-4 py-3">Acara & Tamu</th>
                <th className="px-4 py-3">Estimasi</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EFE7DC]">
              {filtered.map((inq) => (
                <tr key={inq.id} className="hover:bg-[#FBF9F6]">
                  <td className="px-4 py-3.5">
                    <p className="font-mono text-xs font-medium text-[#32251F]">{inq.id}</p>
                    <p className="text-[11px] text-[#655C54]">{formatDateID(inq.createdAt)}</p>
                  </td>
                  <td className="px-4 py-3.5">
                    <p className="font-medium text-[#32251F]">{inq.customerName}</p>
                    <p className="text-xs text-[#655C54]">{inq.phone}</p>
                  </td>
                  <td className="px-4 py-3.5">
                    <p className="text-[#32251F]">{SERVICE_TYPE_LABELS[inq.eventType]}</p>
                    <p className="text-xs text-[#655C54]">
                      {inq.eventDate} · {inq.guestCount} pax
                    </p>
                  </td>
                  <td className="px-4 py-3.5 font-medium text-[#32251F]">
                    {inq.items.length === 0
                      ? "Konsultasi"
                      : inq.hasUnpricedItems || inq.estimateTotal === null
                        ? "Konfirmasi Admin"
                        : formatCurrencyIDR(inq.estimateTotal)}
                  </td>
                  <td className="px-4 py-3.5">
                    <span
                      className={`inline-block border px-2.5 py-0.5 text-[11px] font-medium ${INQUIRY_STATUS_META[inq.status].badgeClass}`}
                    >
                      {INQUIRY_STATUS_META[inq.status].label}
                    </span>
                  </td>
                  <td className="px-4 py-3.5 text-right">
                    <button
                      type="button"
                      onClick={() => openDetail(inq)}
                      className="btn-secondary !px-3 !py-1.5 text-xs"
                    >
                      Detail
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {selected && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={`Detail inquiry ${selected.id}`}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4"
          onClick={() => setSelected(null)}
        >
          <div
            className="max-h-[90vh] w-full max-w-2xl overflow-y-auto border border-[#C4A477] bg-white p-6 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between border-b border-[#EFE7DC] pb-4">
              <div>
                <p className="font-mono text-xs text-[#9F7F52]">{selected.id}</p>
                <h2 className="mt-1 font-editorial text-3xl text-[#32251F]">
                  {selected.customerName}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setSelected(null)}
                aria-label="Tutup detail"
                className="p-1.5 text-[#655C54] hover:text-[#32251F]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {feedback && (
              <div className="mt-4 border border-[#6A9E74] bg-[#DCE8DE] px-3.5 py-2 text-xs text-[#1F4A2B]">
                {feedback}
              </div>
            )}

            <div className="mt-5 grid gap-3 text-sm sm:grid-cols-2">
              <div>
                <p className="text-[11px] uppercase tracking-wider text-[#655C54]">Telepon / WA</p>
                <p className="font-medium">{selected.phone}</p>
              </div>
              <div>
                <p className="text-[11px] uppercase tracking-wider text-[#655C54]">Email</p>
                <p className="font-medium">{selected.email || "-"}</p>
              </div>
              <div>
                <p className="text-[11px] uppercase tracking-wider text-[#655C54]">Acara & Tanggal</p>
                <p className="font-medium">
                  {SERVICE_TYPE_LABELS[selected.eventType]} · {selected.eventDate}
                </p>
              </div>
              <div>
                <p className="text-[11px] uppercase tracking-wider text-[#655C54]">Tamu & Lokasi</p>
                <p className="font-medium">
                  {selected.guestCount} pax · {selected.location}
                </p>
              </div>
            </div>

            {selected.notes && (
              <div className="mt-4 border border-[#EFE7DC] bg-[#FBF9F6] p-3 text-sm">
                <p className="text-[11px] font-semibold uppercase tracking-wider text-[#655C54]">
                  Catatan Pelanggan
                </p>
                <p className="mt-1">{selected.notes}</p>
              </div>
            )}

            {selected.items.length > 0 && (
              <div className="mt-5">
                <p className="mb-2 text-xs font-semibold uppercase tracking-[0.14em] text-[#9F7F52]">
                  Snapshot Item (Tersimpan saat Submit)
                </p>
                <div className="divide-y divide-[#EFE7DC] border border-[#DFD4C5]">
                  {selected.items.map((it) => (
                    <div key={it.id} className="flex items-center justify-between px-4 py-2.5 text-sm">
                      <span>
                        {it.refNameSnapshot} × {it.qty} ({PRICE_UNIT_LABELS[it.priceUnitSnapshot].replace("per ", "")})
                      </span>
                      <span className="font-semibold">
                        {it.lineTotal !== null ? formatCurrencyIDR(it.lineTotal) : "Konfirmasi Admin"}
                      </span>
                    </div>
                  ))}
                  {selected.subtotalEstimate !== null && !selected.hasUnpricedItems && (
                    <>
                      <div className="flex items-center justify-between px-4 py-2 text-xs text-[#655C54]">
                        <span>Subtotal</span>
                        <span>{formatCurrencyIDR(selected.subtotalEstimate)}</span>
                      </div>
                      {selected.serviceChargeEstimate !== null && selected.serviceChargeEstimate > 0 && (
                        <div className="flex items-center justify-between px-4 py-2 text-xs text-[#655C54]">
                          <span>Service Charge</span>
                          <span>{formatCurrencyIDR(selected.serviceChargeEstimate)}</span>
                        </div>
                      )}
                      {selected.taxEstimate !== null && selected.taxEstimate > 0 && (
                        <div className="flex items-center justify-between px-4 py-2 text-xs text-[#655C54]">
                          <span>Pajak</span>
                          <span>{formatCurrencyIDR(selected.taxEstimate)}</span>
                        </div>
                      )}
                    </>
                  )}
                  <div className="flex items-center justify-between bg-[#EFE7DC] px-4 py-2.5 text-sm font-semibold">
                    <span>Estimasi Awal</span>
                    <span>
                      {selected.hasUnpricedItems || selected.estimateTotal === null
                        ? "Perlu Dikonfirmasi"
                        : formatCurrencyIDR(selected.estimateTotal)}
                    </span>
                  </div>
                </div>
              </div>
            )}

            <div className="mt-6 space-y-4 border-t border-[#EFE7DC] pt-5">
              <div>
                <label htmlFor="inq-status-select" className="mb-1 block text-xs font-semibold uppercase tracking-[0.12em]">
                  Status Inquiry
                </label>
                <select
                  id="inq-status-select"
                  value={editStatus}
                  onChange={(e) => setEditStatus(e.target.value as InquiryStatus)}
                  className="input-editorial"
                >
                  {INQUIRY_STATUS_ORDER.map((st) => (
                    <option key={st} value={st}>
                      {INQUIRY_STATUS_META[st].label} — {INQUIRY_STATUS_META[st].description}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label htmlFor="inq-internal-notes" className="mb-1 block text-xs font-semibold uppercase tracking-[0.12em]">
                  Catatan Internal Admin
                </label>
                <textarea
                  id="inq-internal-notes"
                  rows={3}
                  value={editNotes}
                  onChange={(e) => setEditNotes(e.target.value)}
                  placeholder="Catat hasil follow-up, ketersediaan dapur, atau penawaran yang dikirim..."
                  className="input-editorial"
                />
              </div>

              <div className="flex flex-wrap gap-3">
                <button type="button" onClick={handleSave} disabled={saving} className="btn-primary">
                  {saving ? "Menyimpan..." : "Simpan Perubahan"}
                </button>
                <a
                  href={`https://wa.me/${normalizeIndonesianPhone(selected.phone).whatsapp}?text=${encodeURIComponent(
                    `Halo ${selected.customerName}, kami dari ${settings?.brandName || "tim catering"} menindaklanjuti inquiry ${selected.id} untuk acara tanggal ${selected.eventDate}.`
                  )}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-secondary"
                >
                  <MessageCircle className="h-4 w-4" />
                  Hubungi via WhatsApp
                </a>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
