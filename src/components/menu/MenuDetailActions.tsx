"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowRight, Minus, Plus } from "lucide-react";
import { PRICE_UNIT_LABELS } from "@/lib/constants";
import type { MenuItem } from "@/lib/types";
import { AddToInquiryButton } from "@/components/ui/AddToInquiryButton";

interface MenuDetailActionsProps {
  item: MenuItem;
}

export function MenuDetailActions({ item }: MenuDetailActionsProps) {
  const [qty, setQty] = useState(Math.max(1, item.minimumQty));
  const unitWord = PRICE_UNIT_LABELS[item.priceUnit].replace("per ", "");
  const isUnavailable = item.availability === "unavailable";

  return (
    <div className="space-y-4">
      <div>
        <label htmlFor="detail-qty" className="mb-1.5 block text-xs font-semibold uppercase tracking-[0.14em] text-[#655C54]">
          Jumlah ({unitWord}) — Min. {item.minimumQty}
        </label>
        <div className="inline-flex items-center border border-[#DFD4C5] bg-white">
          <button
            type="button"
            aria-label="Kurangi jumlah"
            onClick={() => setQty((q) => Math.max(item.minimumQty, q - 5))}
            className="flex h-11 w-11 items-center justify-center text-[#32251F] hover:bg-[#EFE7DC]"
          >
            <Minus className="h-4 w-4" />
          </button>
          <input
            id="detail-qty"
            type="number"
            min={item.minimumQty}
            value={qty}
            onChange={(e) => setQty(Math.max(item.minimumQty, Number(e.target.value) || item.minimumQty))}
            className="h-11 w-20 border-x border-[#DFD4C5] bg-transparent text-center text-sm font-semibold text-[#32251F]"
          />
          <button
            type="button"
            aria-label="Tambah jumlah"
            onClick={() => setQty((q) => q + 5)}
            className="flex h-11 w-11 items-center justify-center text-[#32251F] hover:bg-[#EFE7DC]"
          >
            <Plus className="h-4 w-4" />
          </button>
        </div>
      </div>

      <div className="flex flex-wrap gap-3">
        <AddToInquiryButton
          refType="menu"
          refId={item.id}
          name={item.name}
          slug={item.slug}
          imagePath={item.imagePath}
          unitPrice={item.price}
          priceUnit={item.priceUnit}
          minQty={item.minimumQty}
          qty={qty}
          disabled={isUnavailable}
          label={isUnavailable ? "Sementara Tidak Tersedia" : "Tambah ke Inquiry Builder"}
          className="flex-1 sm:flex-none"
        />
        <Link href="/inquiry" className="btn-secondary">
          Lihat Ringkasan Inquiry
          <ArrowRight className="h-4 w-4" />
        </Link>
      </div>
    </div>
  );
}
