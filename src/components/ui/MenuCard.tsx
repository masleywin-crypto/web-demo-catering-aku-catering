"use client";

import Link from "next/link";
import { AVAILABILITY_LABELS, PRICE_UNIT_LABELS } from "@/lib/constants";
import type { MenuItem } from "@/lib/types";
import { cn, formatCurrencyIDR } from "@/lib/utils";
import { SafeImage } from "./SafeImage";
import { AddToInquiryButton } from "./AddToInquiryButton";

interface MenuCardProps {
  item: MenuItem;
  categoryName?: string;
}

export function MenuCard({ item, categoryName }: MenuCardProps) {
  const isUnavailable = item.availability === "unavailable";

  return (
    <article className="editorial-card group flex h-full flex-col overflow-hidden">
      <Link
        href={`/menu/${item.slug}`}
        className="relative block aspect-[4/3] overflow-hidden bg-[#EFE7DC]"
      >
        <SafeImage
          src={item.imagePath}
          alt={item.imageAlt}
          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
        />
        <span
          className={cn(
            "absolute left-3 top-3 border px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.14em]",
            item.availability === "available"
              ? "border-[#C4A477] bg-[#F6F1E9]/95 text-[#32251F]"
              : item.availability === "limited"
                ? "border-[#9F7F52] bg-[#32251F]/90 text-[#F6F1E9]"
                : item.availability === "seasonal"
                  ? "border-[#85846D] bg-[#EFE7DC]/95 text-[#3E452F]"
                  : "border-[#9C655F] bg-[#F1E1DF]/95 text-[#7A2B26]"
          )}
        >
          {AVAILABILITY_LABELS[item.availability]}
        </span>
      </Link>

      <div className="flex flex-1 flex-col p-5">
        {categoryName && (
          <p className="mb-1.5 text-[10px] font-semibold uppercase tracking-[0.18em] text-[#9F7F52]">
            {categoryName}
          </p>
        )}
        <Link href={`/menu/${item.slug}`} className="group/title">
          <h3 className="font-editorial text-2xl font-medium leading-snug text-[#32251F] transition-colors group-hover/title:text-[#9F7F52]">
            {item.name}
          </h3>
        </Link>
        <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-[#655C54]">
          {item.description}
        </p>

        <div className="mt-4 flex items-baseline justify-between border-t border-[#EFE7DC] pt-4">
          <div>
            <p className="font-editorial text-xl font-semibold text-[#32251F]">
              {item.price !== null ? formatCurrencyIDR(item.price) : "Hubungi Kami"}
            </p>
            <p className="text-xs text-[#655C54]">
              {item.price !== null ? PRICE_UNIT_LABELS[item.priceUnit] : "Harga dikonfirmasi admin"}
            </p>
          </div>
          <p className="text-right text-xs text-[#655C54]">
            Min. {item.minimumQty}{" "}
            {PRICE_UNIT_LABELS[item.priceUnit].replace("per ", "")}
          </p>
        </div>

        <div className="mt-4 grid grid-cols-2 gap-2 pt-1">
          <Link
            href={`/menu/${item.slug}`}
            className="btn-secondary !px-3 !py-2.5 text-xs"
          >
            Detail
          </Link>
          <AddToInquiryButton
            refType="menu"
            refId={item.id}
            name={item.name}
            slug={item.slug}
            imagePath={item.imagePath}
            unitPrice={item.price}
            priceUnit={item.priceUnit}
            minQty={item.minimumQty}
            disabled={isUnavailable}
            label={isUnavailable ? "Kosong" : "Pilih"}
            className="!px-3 !py-2.5 text-xs"
          />
        </div>
      </div>
    </article>
  );
}
