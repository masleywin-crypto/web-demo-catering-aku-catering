"use client";

import { Plus, Check } from "lucide-react";
import { useState } from "react";
import { useInquiryCart } from "@/components/providers/InquiryProvider";
import type { PriceUnit } from "@/lib/types";
import { cn } from "@/lib/utils";

interface AddToInquiryButtonProps {
  refType: "menu" | "package";
  refId: string;
  name: string;
  slug: string;
  imagePath: string;
  unitPrice: number | null;
  priceUnit: PriceUnit;
  minQty: number;
  qty?: number;
  disabled?: boolean;
  label?: string;
  variant?: "primary" | "secondary";
  className?: string;
}

export function AddToInquiryButton({
  refType,
  refId,
  name,
  slug,
  imagePath,
  unitPrice,
  priceUnit,
  minQty,
  qty,
  disabled = false,
  label = "Tambah ke Inquiry",
  variant = "primary",
  className,
}: AddToInquiryButtonProps) {
  const { addItem } = useInquiryCart();
  const [justAdded, setJustAdded] = useState(false);

  const handleClick = () => {
    if (disabled) return;
    addItem(
      {
        refType,
        refId,
        name,
        slug,
        imagePath,
        unitPrice,
        priceUnit,
        minQty: Math.max(1, minQty),
      },
      qty
    );
    setJustAdded(true);
    window.setTimeout(() => setJustAdded(false), 1400);
  };

  return (
    <button
      type="button"
      onClick={handleClick}
      disabled={disabled}
      className={cn(
        variant === "primary" ? "btn-primary" : "btn-secondary",
        className
      )}
    >
      {justAdded ? (
        <>
          <Check className="h-4 w-4" />
          Ditambahkan
        </>
      ) : (
        <>
          <Plus className="h-4 w-4" />
          {label}
        </>
      )}
    </button>
  );
}
