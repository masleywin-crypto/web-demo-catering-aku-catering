"use client";

import { useState } from "react";
import Link from "next/link";
import { Calculator, MessageCircle, ShoppingBag, UtensilsCrossed, X } from "lucide-react";
import { normalizeIndonesianPhone } from "@/lib/pricing";

interface FloatingWhatsAppProps {
  brandName: string;
  whatsappNumber: string;
}

export function FloatingWhatsApp({ brandName, whatsappNumber }: FloatingWhatsAppProps) {
  const [open, setOpen] = useState(false);
  const { whatsapp } = normalizeIndonesianPhone(whatsappNumber);
  const waHref = `https://wa.me/${whatsapp}?text=${encodeURIComponent(
    `Halo ${brandName}, saya ingin konsultasi mengenai kebutuhan catering.`
  )}`;

  return (
    <div className="fixed bottom-5 right-5 z-40 flex flex-col items-end gap-3">
      {open && (
        <div
          role="dialog"
          aria-label={`Bantuan cepat ${brandName}`}
          className="w-72 border border-[#C4A477] bg-[#F6F1E9] shadow-2xl"
        >
          <div className="flex items-start justify-between bg-[#242321] px-4 py-3.5 text-[#F6F1E9]">
            <div>
              <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[#C4A477]">
                KONSULTASI CEPAT
              </p>
              <p className="font-editorial text-lg">Ada yang bisa kami bantu?</p>
            </div>
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label="Tutup panel bantuan"
              className="text-[#CFC4B4] hover:text-white"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
          <div className="divide-y divide-[#DFD4C5] p-2 text-sm">
            <Link
              href="/kalkulator"
              onClick={() => setOpen(false)}
              className="flex items-center gap-3 px-3 py-2.5 text-[#32251F] hover:bg-[#EFE7DC]"
            >
              <Calculator className="h-4 w-4 text-[#9F7F52]" />
              <span>Hitung di Kalkulator Catering</span>
            </Link>
            <Link
              href="/menu"
              onClick={() => setOpen(false)}
              className="flex items-center gap-3 px-3 py-2.5 text-[#32251F] hover:bg-[#EFE7DC]"
            >
              <UtensilsCrossed className="h-4 w-4 text-[#9F7F52]" />
              <span>Lihat Katalog Menu Lengkap</span>
            </Link>
            <Link
              href="/inquiry"
              onClick={() => setOpen(false)}
              className="flex items-center gap-3 px-3 py-2.5 text-[#32251F] hover:bg-[#EFE7DC]"
            >
              <ShoppingBag className="h-4 w-4 text-[#9F7F52]" />
              <span>Susun Inquiry Builder</span>
            </Link>
            <a
              href={waHref}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-1 flex items-center justify-center gap-2 bg-[#32251F] px-3 py-2.5 text-xs font-semibold uppercase tracking-[0.12em] text-[#F6F1E9] hover:bg-[#242321]"
            >
              <MessageCircle className="h-4 w-4 text-[#C4A477]" />
              Chat WhatsApp Langsung
            </a>
          </div>
        </div>
      )}

      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-label={open ? "Tutup tombol konsultasi WhatsApp" : "Buka bantuan cepat WhatsApp"}
        aria-expanded={open}
        className="inline-flex h-12 items-center gap-2 rounded-full border border-[#C4A477] bg-[#242321] px-4 text-xs font-semibold tracking-wide text-[#F6F1E9] shadow-lg transition-transform hover:scale-[1.03]"
      >
        <MessageCircle className="h-4 w-4 text-[#C4A477]" />
        <span className="hidden sm:inline">Bantuan Cepat</span>
      </button>
    </div>
  );
}
