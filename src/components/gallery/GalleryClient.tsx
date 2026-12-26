"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { ImageIcon, X } from "lucide-react";
import type { GalleryItem } from "@/lib/types";
import { SafeImage } from "@/components/ui/SafeImage";

interface GalleryClientProps {
  items: GalleryItem[];
}

export function GalleryClient({ items }: GalleryClientProps) {
  const [selectedCategory, setSelectedCategory] = useState("Semua");
  const [activeItem, setActiveItem] = useState<GalleryItem | null>(null);

  const categories = useMemo(() => {
    const uniq = Array.from(new Set(items.map((i) => i.category)));
    return ["Semua", ...uniq];
  }, [items]);

  const filtered = useMemo(() => {
    if (selectedCategory === "Semua") return items;
    return items.filter((i) => i.category === selectedCategory);
  }, [items, selectedCategory]);

  if (items.length === 0) {
    return (
      <div className="mx-auto max-w-2xl border border-dashed border-[#C4A477] bg-white px-8 py-20 text-center">
        <div className="mx-auto mb-5 flex h-14 w-14 items-center justify-center rounded-full border border-[#DFD4C5] bg-[#EFE7DC]">
          <ImageIcon className="h-6 w-6 text-[#9F7F52]" />
        </div>
        <h2 className="font-editorial text-3xl font-medium text-[#32251F]">
          Galeri Segera Hadir
        </h2>
        <p className="mx-auto mt-3 max-w-md text-sm leading-relaxed text-[#655C54]">
          Saat ini dokumentasi acara masih dalam tahap kurasi dan pengumpulan foto asli.
          Foto portofolio dapat ditambahkan kapan saja melalui Dashboard Admin.
        </p>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <Link href="/menu" className="btn-primary">
            Lihat Katalog Menu
          </Link>
          <Link href="/contact" className="btn-secondary">
            Hubungi Kami
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div>
      <div className="mb-8 flex flex-wrap gap-2">
        {categories.map((cat) => (
          <button
            key={cat}
            type="button"
            onClick={() => setSelectedCategory(cat)}
            className={`border px-4 py-2 text-xs font-medium uppercase tracking-[0.14em] transition-colors ${
              selectedCategory === cat
                ? "border-[#32251F] bg-[#32251F] text-[#F6F1E9]"
                : "border-[#DFD4C5] bg-white text-[#32251F] hover:border-[#C4A477]"
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      {filtered.length === 0 ? (
        <div className="border border-[#DFD4C5] bg-white p-12 text-center text-sm text-[#655C54]">
          Belum ada foto galeri pada kategori ini.
        </div>
      ) : (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setActiveItem(item)}
              className="editorial-card group overflow-hidden text-left"
            >
              <div className="aspect-[4/3] overflow-hidden bg-[#EFE7DC]">
                <SafeImage
                  src={item.imagePath}
                  alt={item.imageAlt}
                  className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.04]"
                />
              </div>
              <div className="p-5">
                <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-[#9F7F52]">
                  {item.category}
                </p>
                <h3 className="mt-1 font-editorial text-2xl font-medium text-[#32251F]">
                  {item.title}
                </h3>
                <p className="mt-1.5 text-sm text-[#655C54]">{item.caption}</p>
              </div>
            </button>
          ))}
        </div>
      )}

      {activeItem && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={activeItem.title}
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#242321]/85 p-4"
          onClick={() => setActiveItem(null)}
        >
          <div
            className="relative w-full max-w-3xl border border-[#C4A477]/50 bg-[#F6F1E9] shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setActiveItem(null)}
              aria-label="Tutup lightbox"
              className="absolute right-3 top-3 z-10 flex h-10 w-10 items-center justify-center border border-[#DFD4C5] bg-white text-[#32251F] hover:border-[#C4A477]"
            >
              <X className="h-5 w-5" />
            </button>
            <div className="aspect-[16/10] bg-[#EFE7DC]">
              <SafeImage
                src={activeItem.imagePath}
                alt={activeItem.imageAlt}
                className="h-full w-full object-cover"
              />
            </div>
            <div className="p-6">
              <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#9F7F52]">
                {activeItem.category}
              </p>
              <h3 className="mt-1 font-editorial text-3xl font-medium text-[#32251F]">
                {activeItem.title}
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-[#655C54]">
                {activeItem.description || activeItem.caption}
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
