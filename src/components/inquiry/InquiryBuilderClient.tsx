"use client";

import { useMemo, useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  AlertCircle,
  ArrowRight,
  MessageCircle,
  Minus,
  Plus,
  Send,
  Trash2,
} from "lucide-react";
import { PRICE_UNIT_LABELS, SERVICE_TYPE_LABELS } from "@/lib/constants";
import { buildWhatsAppInquiryUrl } from "@/lib/pricing";
import type { BusinessSettings, ServiceTypeSlug } from "@/lib/types";
import { formatCurrencyIDR } from "@/lib/utils";
import { useInquiryCart } from "@/components/providers/InquiryProvider";
import { SafeImage } from "@/components/ui/SafeImage";

interface InquiryBuilderClientProps {
  settings: BusinessSettings;
  sourcePage?: string;
}

function getTodayIsoDate(): string {
  const now = new Date();
  return [
    now.getFullYear(),
    String(now.getMonth() + 1).padStart(2, "0"),
    String(now.getDate()).padStart(2, "0"),
  ].join("-");
}

export function InquiryBuilderClient({
  settings,
  sourcePage = "/inquiry",
}: InquiryBuilderClientProps) {
  const router = useRouter();
  const { items, hydrated, updateQty, removeItem, clearItems } = useInquiryCart();

  const [customerName, setCustomerName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [eventType, setEventType] = useState<ServiceTypeSlug>("wedding");
  const [eventDate, setEventDate] = useState("");
  const [location, setLocation] = useState("");
  const [guestCount, setGuestCount] = useState<number>(50);
  const [notes, setNotes] = useState("");
  const [honeypot, setHoneypot] = useState("");

  const [submitting, setSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const validationIssues = useMemo(() => {
    const issues: string[] = [];
    for (const item of items) {
      if (item.qty < item.minQty) {
        issues.push(
          `Minimum order "${item.name}" adalah ${item.minQty} ${PRICE_UNIT_LABELS[item.priceUnit].replace("per ", "")}.`
        );
      }
    }
    return issues;
  }, [items]);

  const estimate = useMemo(() => {
    if (items.length === 0) {
      return {
        hasUnpriced: false,
        subtotal: null as number | null,
        serviceCharge: null as number | null,
        tax: null as number | null,
        total: null as number | null,
      };
    }
    const hasUnpriced = items.some((i) => i.unitPrice === null);
    if (hasUnpriced) {
      return {
        hasUnpriced: true,
        subtotal: null,
        serviceCharge: null,
        tax: null,
        total: null,
      };
    }
    const subtotal = items.reduce((sum, i) => sum + (i.unitPrice ?? 0) * i.qty, 0);
    const serviceCharge =
      settings.serviceChargePercent > 0
        ? Math.round((subtotal * settings.serviceChargePercent) / 100)
        : 0;
    const tax =
      settings.taxPercent > 0
        ? Math.round(((subtotal + serviceCharge) * settings.taxPercent) / 100)
        : 0;
    return {
      hasUnpriced: false,
      subtotal,
      serviceCharge,
      tax,
      total: subtotal + serviceCharge + tax,
    };
  }, [items, settings.serviceChargePercent, settings.taxPercent]);

  const whatsappPreviewUrl = useMemo(() => {
    return buildWhatsAppInquiryUrl({
      whatsappNumber: settings.whatsappNumber,
      brandName: settings.brandName,
      customerName: customerName || undefined,
      eventType,
      eventDate: eventDate || undefined,
      location: location || undefined,
      guestCount: guestCount || undefined,
      notes: notes || undefined,
      items: items.map((i) => ({
        name: i.name,
        qty: i.qty,
        unitLabel: PRICE_UNIT_LABELS[i.priceUnit].replace("per ", ""),
        lineTotal: i.unitPrice !== null ? i.unitPrice * i.qty : null,
      })),
      estimateTotal: estimate.total,
      hasUnpricedItems: estimate.hasUnpriced,
    });
  }, [
    settings.whatsappNumber,
    settings.brandName,
    customerName,
    eventType,
    eventDate,
    location,
    guestCount,
    notes,
    items,
    estimate.total,
    estimate.hasUnpriced,
  ]);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);

    if (validationIssues.length > 0) {
      setErrorMessage(validationIssues[0]);
      return;
    }

    setSubmitting(true);
    try {
      const response = await fetch("/api/inquiries", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          customerName,
          phone,
          email,
          eventType,
          eventDate,
          location,
          guestCount: Number(guestCount),
          notes,
          sourcePage,
          website: honeypot,
          items: items.map((i) => ({
            refType: i.refType,
            refId: i.refId,
            qty: i.qty,
          })),
        }),
      });

      const json = (await response.json()) as {
        success: boolean;
        message: string;
        data?: { inquiry: { id: string; estimateTotal: number | null; hasUnpricedItems: boolean }; whatsappUrl: string };
      };

      if (!response.ok || !json.success || !json.data) {
        setErrorMessage(json.message || "Gagal mengirim inquiry.");
        return;
      }

      try {
        window.sessionStorage.setItem(
          "aku_catering_last_inquiry",
          JSON.stringify(json.data)
        );
      } catch {
        // Ignore storage error
      }

      clearItems();
      router.push(`/inquiry/success?id=${encodeURIComponent(json.data.inquiry.id)}`);
    } catch {
      router.push("/inquiry/failed");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="grid gap-10 lg:grid-cols-12">
      <div className="space-y-8 lg:col-span-7">
        <section className="border border-[#DFD4C5] bg-white p-6">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#EFE7DC] pb-4">
            <div>
              <h2 className="font-editorial text-2xl font-medium text-[#32251F]">
                1. Menu & Paket Pilihan
              </h2>
              <p className="text-xs text-[#655C54]">
                Opsional — Anda juga dapat mengirim konsultasi umum tanpa memilih item terlebih dahulu.
              </p>
            </div>
            <Link href="/menu" className="btn-secondary !px-3.5 !py-2 text-xs">
              + Tambah Menu
            </Link>
          </div>

          {!hydrated ? (
            <p className="py-8 text-center text-sm text-[#655C54]">Memuat pilihan Anda...</p>
          ) : items.length === 0 ? (
            <div className="py-10 text-center">
              <p className="font-editorial text-xl text-[#32251F]">
                Belum ada menu atau paket dipilih
              </p>
              <p className="mt-1.5 text-sm text-[#655C54]">
                Jelajahi katalog untuk menambahkan menu, atau lanjutkan mengisi form konsultasi di bawah.
              </p>
              <div className="mt-5 flex flex-wrap justify-center gap-3">
                <Link href="/menu" className="btn-secondary !py-2 text-xs">
                  Jelajahi Menu
                </Link>
                <Link href="/packages" className="btn-secondary !py-2 text-xs">
                  Lihat Paket
                </Link>
              </div>
            </div>
          ) : (
            <ul className="divide-y divide-[#EFE7DC]">
              {items.map((item) => {
                const belowMin = item.qty < item.minQty;
                const unitWord = PRICE_UNIT_LABELS[item.priceUnit].replace("per ", "");
                return (
                  <li key={`${item.refType}-${item.refId}`} className="flex flex-col gap-4 py-5 sm:flex-row sm:items-center">
                    <div className="h-20 w-24 shrink-0 overflow-hidden border border-[#DFD4C5] bg-[#EFE7DC]">
                      <SafeImage
                        src={item.imagePath}
                        alt={item.name}
                        className="h-full w-full object-cover"
                      />
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-[#9F7F52]">
                        {item.refType === "package" ? "Paket" : "Menu"}
                      </p>
                      <h3 className="font-editorial text-xl font-medium text-[#32251F]">
                        {item.name}
                      </h3>
                      <p className="text-xs text-[#655C54]">
                        {item.unitPrice !== null
                          ? `${formatCurrencyIDR(item.unitPrice)} ${PRICE_UNIT_LABELS[item.priceUnit]}`
                          : "Harga dikonfirmasi admin"}{" "}
                        · Min. {item.minQty} {unitWord}
                      </p>
                      {belowMin && (
                        <p className="mt-1 text-xs font-medium text-[#8C2D24]">
                          Jumlah kurang dari minimum order ({item.minQty} {unitWord}).
                        </p>
                      )}
                    </div>
                    <div className="flex items-center justify-between gap-3 sm:flex-col sm:items-end">
                      <div className="inline-flex items-center border border-[#DFD4C5]">
                        <button
                          type="button"
                          aria-label={`Kurangi jumlah ${item.name}`}
                          onClick={() => updateQty(item.refType, item.refId, Math.max(1, item.qty - (item.priceUnit === "per_package" ? 1 : 5)))}
                          className="flex h-8 w-8 items-center justify-center hover:bg-[#EFE7DC]"
                        >
                          <Minus className="h-3.5 w-3.5" />
                        </button>
                        <input
                          type="number"
                          min={1}
                          aria-label={`Jumlah ${item.name}`}
                          value={item.qty}
                          onChange={(e) =>
                            updateQty(item.refType, item.refId, Math.max(1, Number(e.target.value) || 1))
                          }
                          className="h-8 w-14 border-x border-[#DFD4C5] text-center text-xs font-semibold"
                        />
                        <button
                          type="button"
                          aria-label={`Tambah jumlah ${item.name}`}
                          onClick={() => updateQty(item.refType, item.refId, item.qty + (item.priceUnit === "per_package" ? 1 : 5))}
                          className="flex h-8 w-8 items-center justify-center hover:bg-[#EFE7DC]"
                        >
                          <Plus className="h-3.5 w-3.5" />
                        </button>
                      </div>
                      <div className="flex items-center gap-3">
                        <span className="text-sm font-semibold text-[#32251F]">
                          {item.unitPrice !== null
                            ? formatCurrencyIDR(item.unitPrice * item.qty)
                            : "Konfirmasi Admin"}
                        </span>
                        <button
                          type="button"
                          onClick={() => removeItem(item.refType, item.refId)}
                          aria-label={`Hapus ${item.name}`}
                          className="text-[#847B72] hover:text-[#7A2B26]"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </section>

        <form onSubmit={handleSubmit} className="border border-[#DFD4C5] bg-white p-6">
          <div className="border-b border-[#EFE7DC] pb-4">
            <h2 className="font-editorial text-2xl font-medium text-[#32251F]">
              2. Detail Acara & Kontak Anda
            </h2>
            <p className="text-xs text-[#655C54]">
              Pengiriman inquiry bukan konfirmasi booking otomatis — tim admin akan memverifikasi tanggal dan detail penawaran.
            </p>
          </div>

          {errorMessage && (
            <div
              role="alert"
              className="mt-5 flex items-start gap-2.5 border border-[#C98E88] bg-[#F1E1DF] p-3.5 text-sm text-[#7A2B26]"
            >
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
              <span>{errorMessage}</span>
            </div>
          )}

          <div className="hidden" aria-hidden="true">
            <label htmlFor="website-field">Website</label>
            <input
              id="website-field"
              type="text"
              tabIndex={-1}
              autoComplete="off"
              value={honeypot}
              onChange={(e) => setHoneypot(e.target.value)}
            />
          </div>

          <div className="mt-5 grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="inq-name" className="mb-1 block text-xs font-semibold uppercase tracking-[0.12em] text-[#32251F]">
                Nama Lengkap *
              </label>
              <input
                id="inq-name"
                type="text"
                required
                value={customerName}
                onChange={(e) => setCustomerName(e.target.value)}
                placeholder="Contoh: Nadia Pratama"
                className="input-editorial"
              />
            </div>

            <div>
              <label htmlFor="inq-phone" className="mb-1 block text-xs font-semibold uppercase tracking-[0.12em] text-[#32251F]">
                Nomor WhatsApp / Telepon *
              </label>
              <input
                id="inq-phone"
                type="tel"
                required
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="0812-xxxx-xxxx"
                className="input-editorial"
              />
            </div>

            <div>
              <label htmlFor="inq-email" className="mb-1 block text-xs font-semibold uppercase tracking-[0.12em] text-[#32251F]">
                Email (Opsional)
              </label>
              <input
                id="inq-email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="nama@email.com"
                className="input-editorial"
              />
            </div>

            <div>
              <label htmlFor="inq-event-type" className="mb-1 block text-xs font-semibold uppercase tracking-[0.12em] text-[#32251F]">
                Jenis Acara *
              </label>
              <select
                id="inq-event-type"
                value={eventType}
                onChange={(e) => setEventType(e.target.value as ServiceTypeSlug)}
                className="input-editorial"
              >
                {(Object.keys(SERVICE_TYPE_LABELS) as ServiceTypeSlug[]).map((slug) => (
                  <option key={slug} value={slug}>
                    {SERVICE_TYPE_LABELS[slug]}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="inq-date" className="mb-1 block text-xs font-semibold uppercase tracking-[0.12em] text-[#32251F]">
                Tanggal Acara *
              </label>
              <input
                id="inq-date"
                type="date"
                required
                min={getTodayIsoDate()}
                value={eventDate}
                onChange={(e) => setEventDate(e.target.value)}
                className="input-editorial"
              />
            </div>

            <div>
              <label htmlFor="inq-guests" className="mb-1 block text-xs font-semibold uppercase tracking-[0.12em] text-[#32251F]">
                Estimasi Jumlah Tamu (Pax) *
              </label>
              <input
                id="inq-guests"
                type="number"
                required
                min={1}
                value={guestCount}
                onChange={(e) => setGuestCount(Math.max(1, Number(e.target.value) || 1))}
                className="input-editorial"
              />
            </div>

            <div className="sm:col-span-2">
              <label htmlFor="inq-location" className="mb-1 block text-xs font-semibold uppercase tracking-[0.12em] text-[#32251F]">
                Lokasi / Wilayah Acara *
              </label>
              <input
                id="inq-location"
                type="text"
                required
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                placeholder="Contoh: Kemang, Jakarta Selatan"
                className="input-editorial"
              />
            </div>

            <div className="sm:col-span-2">
              <label htmlFor="inq-notes" className="mb-1 block text-xs font-semibold uppercase tracking-[0.12em] text-[#32251F]">
                Catatan Tambahan / Preferensi Khusus
              </label>
              <textarea
                id="inq-notes"
                rows={4}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Tuliskan waktu penyajian, kebutuhan alergi/diet, atau konsep meja yang diinginkan..."
                className="input-editorial"
              />
            </div>
          </div>

          <div className="mt-6 flex flex-wrap gap-3">
            <button
              type="submit"
              disabled={submitting || validationIssues.length > 0}
              className="btn-primary flex-1 sm:flex-none"
            >
              <Send className="h-4 w-4" />
              {submitting ? "Mengirim Inquiry..." : "Kirim Inquiry ke Website"}
            </button>
            <a
              href={whatsappPreviewUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-secondary flex-1 sm:flex-none"
            >
              <MessageCircle className="h-4 w-4" />
              Kirim via WhatsApp
            </a>
          </div>
        </form>
      </div>

      <aside className="lg:col-span-5">
        <div className="sticky top-28 border border-[#C4A477]/80 bg-[#EFE7DC] p-6">
          <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#9F7F52]">
            RINGKASAN INQUIRY
          </p>
          <h2 className="mt-1 font-editorial text-3xl font-medium text-[#32251F]">
            Estimasi Awal
          </h2>

          <div className="mt-5 space-y-2.5 border-y border-[#D8CBB8] py-4 text-sm">
            <div className="flex justify-between">
              <span className="text-[#655C54]">Total Item Dipilih</span>
              <span className="font-semibold text-[#32251F]">{items.length} baris</span>
            </div>
            <div className="flex justify-between">
              <span className="text-[#655C54]">Subtotal Menu/Paket</span>
              <span className="font-semibold text-[#32251F]">
                {items.length === 0
                  ? "-"
                  : estimate.hasUnpriced || estimate.subtotal === null
                    ? "Dikonfirmasi Admin"
                    : formatCurrencyIDR(estimate.subtotal)}
              </span>
            </div>
            {settings.serviceChargePercent > 0 && !estimate.hasUnpriced && estimate.serviceCharge !== null && (
              <div className="flex justify-between">
                <span className="text-[#655C54]">
                  Service Charge ({settings.serviceChargePercent}%)
                </span>
                <span className="font-semibold text-[#32251F]">
                  {formatCurrencyIDR(estimate.serviceCharge)}
                </span>
              </div>
            )}
            {settings.taxPercent > 0 && !estimate.hasUnpriced && estimate.tax !== null && (
              <div className="flex justify-between">
                <span className="text-[#655C54]">Pajak ({settings.taxPercent}%)</span>
                <span className="font-semibold text-[#32251F]">
                  {formatCurrencyIDR(estimate.tax)}
                </span>
              </div>
            )}
            <div className="flex justify-between">
              <span className="text-[#655C54]">Biaya Pengiriman</span>
              <span className="text-right font-medium text-[#32251F]">
                Dikonfirmasi Admin
              </span>
            </div>
          </div>

          <div className="mt-4 flex items-baseline justify-between">
            <span className="text-sm font-semibold text-[#32251F]">Indikasi Total</span>
            <span className="font-editorial text-3xl font-semibold text-[#32251F]">
              {items.length === 0
                ? "-"
                : estimate.hasUnpriced || estimate.total === null
                  ? "Konfirmasi Admin"
                  : formatCurrencyIDR(estimate.total)}
            </span>
          </div>

          <p className="mt-3 text-xs leading-relaxed text-[#655C54]">
            * Angka di atas adalah indikasi UI awal. Saat dikirim, backend menghitung ulang seluruh subtotal dari data katalog terbaru. Biaya pengiriman dan ketersediaan jadwal selalu dikonfirmasi admin.
          </p>

          <div className="mt-5 border border-[#DFD4C5] bg-white p-4 text-xs leading-relaxed text-[#655C54]">
            <p className="font-semibold text-[#32251F]">Status Setelah Pengiriman:</p>
            <p className="mt-1">
              Inquiry akan tercatat dengan status <strong>NEW</strong> dan nomor ID unik. Admin kami akan menghubungi Anda untuk konfirmasi resmi.
            </p>
          </div>

          <Link
            href="/service-areas"
            className="mt-4 inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.14em] text-[#32251F] hover:text-[#9F7F52]"
          >
            Lihat Informasi Area Layanan
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      </aside>
    </div>
  );
}
