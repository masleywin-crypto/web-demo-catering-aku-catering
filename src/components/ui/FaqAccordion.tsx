"use client";

import { useState } from "react";
import { ChevronDown } from "lucide-react";
import type { FaqItem } from "@/lib/types";
import { cn } from "@/lib/utils";

interface FaqAccordionProps {
  items: FaqItem[];
}

export function FaqAccordion({ items }: FaqAccordionProps) {
  const [openId, setOpenId] = useState<string | null>(items[0]?.id ?? null);

  if (items.length === 0) {
    return (
      <div className="border border-[#DFD4C5] bg-white p-8 text-center text-sm text-[#655C54]">
        Belum ada FAQ yang dipublikasikan.
      </div>
    );
  }

  return (
    <div className="divide-y divide-[#DFD4C5] border border-[#DFD4C5] bg-white">
      {items.map((item) => {
        const isOpen = openId === item.id;
        return (
          <div key={item.id}>
            <button
              type="button"
              onClick={() => setOpenId(isOpen ? null : item.id)}
              aria-expanded={isOpen}
              className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left transition-colors hover:bg-[#F6F1E9]/60"
            >
              <span className="font-editorial text-xl font-medium text-[#32251F]">
                {item.question}
              </span>
              <ChevronDown
                className={cn(
                  "h-4 w-4 shrink-0 text-[#9F7F52] transition-transform duration-200",
                  isOpen && "rotate-180"
                )}
              />
            </button>
            {isOpen && (
              <div className="border-t border-[#EFE7DC] bg-[#FBF9F6] px-5 py-4 text-sm leading-relaxed text-[#655C54]">
                {item.answer}
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}
