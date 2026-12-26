"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { CheckCircle2, MessageCircle, ArrowRight } from "lucide-react";
import { formatCurrencyIDR } from "@/lib/utils";

interface LastInquiryPayload {
  inquiry: {
    id: string;
    customerName: string;
    eventDate: string;
    location: string;
    guestCount: number;
    status: string;
    estimateTotal: number | null;
    hasUnpricedItems: boolean;
    items: {
      id: string;
      refNameSnapshot: string;
      qty: number;
      lineTotal: number | null;
    }[];
  };
  whatsappUrl: string;
}

export default function InquirySuccessPage() {
  const [data, setData] = useState<LastInquiryPayload | null>(null);
  const [queryId, setQueryId] = useState<string | null>(null);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    setQueryId(params.get("id"));
    try {
      const raw = window.sessionStorage.getItem("aku_catering_last_inquiry");
      if (raw) {
        const parsed = JSON.parse(raw) as LastInquiryPayload;
        setData(parsed);
      }
    } catch {
      // Ignore
    }
  }, []);

  const displayId = data?.inquiry.id || queryId || "-";

  return (
    <div className="flex min-h-screen items-center justify-center bg-[#F6F1E9] px-4 py-16">
      <div className="w-full max-w-2xl border border-[#C4A477] bg-white p-8 shadow-sm sm:p-10">
        <div className="text-center">
          <CheckCircle2 className="mx-auto h-12 w-12 text-[#85846D]" />
          <p className="mt-4 text-[11px] font-semibold uppercase tracking-[0.22em] text-[#9F7F52]">
            INQUIRY TERSIMPAN — STATUS: NEW
          </p>
          <h1 className="mt-2 font-editorial text-4xl font-medium text-[#32251F]">
            Terima Kasih atas Konsultasi Anda
          </h1>
          <p className="mx-auto mt-3 max-w-lg text-sm leading-relaxed text-[#655C54]">
            Permintaan penawaran Anda telah tercatat di sistem kami. Harap dicatat bahwa ini{" "}
            <strong>bukan konfirmasi booking otomatis</strong>; tim admin akan memeriksa ketersediaan tanggal dan menghubungi Anda segera.
          </p>
        </div>

        <div className="mt-8 border border-[#DFD4C5] bg-[#F6F1E9] p-5 text-sm">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#DFD4C5] pb-3">
            <span className="text-xs uppercase tracking-[0.14em] text-[#655C54]">ID Inquiry</span>
            <span className="font-mono text-sm font-semibold text-[#32251F]">{displayId}</span>
          </div>

          {data && (
            <div className="mt-4 space-y-2 text-[#32251F]">
              <div className="flex justify-between">
                <span className="text-[#655C54]">Nama</span>
                <span className="font-medium">{data.inquiry.customerName}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#655C54]">Tanggal Acara</span>
                <span className="font-medium">{data.inquiry.eventDate}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#655C54]">Lokasi</span>
                <span className="font-medium">{data.inquiry.location}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#655C54]">Estimasi Awal</span>
                <span className="font-semibold">
                  {data.inquiry.items.length === 0
                    ? "Konsultasi Umum"
                    : data.inquiry.hasUnpricedItems || data.inquiry.estimateTotal === null
                      ? "Dikonfirmasi Admin"
                      : formatCurrencyIDR(data.inquiry.estimateTotal)}
                </span>
              </div>
              {data.inquiry.items.length > 0 && (
                <div className="mt-3 border-t border-[#DFD4C5] pt-3">
                  <p className="mb-1.5 text-xs font-semibold uppercase tracking-[0.14em] text-[#9F7F52]">
                    Snapshot Item
                  </p>
                  <ul className="space-y-1 text-xs">
                    {data.inquiry.items.map((it) => (
                      <li key={it.id} className="flex justify-between gap-2">
                        <span>
                          {it.refNameSnapshot} × {it.qty}
                        </span>
                        <span>
                          {it.lineTotal !== null
                            ? formatCurrencyIDR(it.lineTotal)
                            : "Konfirmasi Admin"}
                        </span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          )}
        </div>

        <div className="mt-8 flex flex-wrap justify-center gap-3">
          {data?.whatsappUrl && (
            <a
              href={data.whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-primary"
            >
              <MessageCircle className="h-4 w-4" />
              Lanjutkan via WhatsApp
            </a>
          )}
          <Link href="/menu" className="btn-secondary">
            Kembali ke Katalog
            <ArrowRight className="h-4 w-4" />
          </Link>
          <Link href="/admin/inquiries" className="inline-flex items-center px-4 py-2 text-xs font-semibold uppercase tracking-[0.14em] text-[#9F7F52] hover:underline">
            Lihat di Admin →
          </Link>
        </div>
      </div>
    </div>
  );
}
