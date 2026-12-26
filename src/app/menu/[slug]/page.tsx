import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, Info } from "lucide-react";
import { getPublicCatalogData } from "@/lib/repositories";
import {
  AVAILABILITY_LABELS,
  PRICE_UNIT_LABELS,
  SERVICE_TYPE_LABELS,
} from "@/lib/constants";
import { buildCategoryLookup, formatCurrencyIDR } from "@/lib/utils";
import { PublicShell } from "@/components/ui/PublicShell";
import { SafeImage } from "@/components/ui/SafeImage";
import { MenuCard } from "@/components/ui/MenuCard";
import { MenuDetailActions } from "@/components/menu/MenuDetailActions";

export const dynamic = "force-dynamic";

export default async function MenuDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const { settings, categories, menuItems } = await getPublicCatalogData();
  const item = menuItems.find((m) => m.slug === slug);
  if (!item) {
    notFound();
  }

  const categoryLookup = buildCategoryLookup(categories);
  const categoryName = categoryLookup[item.categoryId] || "Menu";
  const related = menuItems
    .filter((m) => m.id !== item.id && (m.categoryId === item.categoryId || m.isFeatured))
    .slice(0, 3);

  return (
    <PublicShell settings={settings}>
      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8 lg:py-14">
        <Link
          href="/menu"
          className="mb-8 inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.16em] text-[#655C54] hover:text-[#32251F]"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Kembali ke Katalog Menu
        </Link>

        <div className="grid gap-10 lg:grid-cols-12">
          <div className="lg:col-span-6">
            <div className="aspect-[4/3] overflow-hidden border border-[#DFD4C5] bg-[#EFE7DC]">
              <SafeImage
                src={item.imagePath}
                alt={item.imageAlt}
                className="h-full w-full object-cover"
                priority
              />
            </div>
          </div>

          <div className="flex flex-col justify-center lg:col-span-6">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#9F7F52]">
                {categoryName}
              </span>
              <span className="text-[#DFD4C5]">•</span>
              <span className="border border-[#C4A477] bg-[#EFE7DC] px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-[0.14em] text-[#32251F]">
                {AVAILABILITY_LABELS[item.availability]}
              </span>
            </div>

            <h1 className="mt-3 font-editorial text-4xl font-medium leading-tight text-[#32251F] sm:text-5xl">
              {item.name}
            </h1>

            <p className="mt-4 text-base leading-relaxed text-[#655C54]">
              {item.description}
            </p>

            <div className="mt-6 grid grid-cols-2 gap-4 border-y border-[#DFD4C5] py-5">
              <div>
                <p className="text-[11px] uppercase tracking-[0.16em] text-[#655C54]">
                  Harga Satuan
                </p>
                <p className="mt-1 font-editorial text-3xl font-semibold text-[#32251F]">
                  {item.price !== null ? formatCurrencyIDR(item.price) : "Hubungi Kami"}
                </p>
                <p className="text-xs text-[#655C54]">
                  {item.price !== null ? PRICE_UNIT_LABELS[item.priceUnit] : "Harga dikonfirmasi admin"}
                </p>
              </div>
              <div>
                <p className="text-[11px] uppercase tracking-[0.16em] text-[#655C54]">
                  Minimum Order
                </p>
                <p className="mt-1 font-editorial text-3xl font-semibold text-[#32251F]">
                  {item.minimumQty} {PRICE_UNIT_LABELS[item.priceUnit].replace("per ", "")}
                </p>
                <p className="text-xs text-[#655C54]">Jadwal dikonfirmasi admin</p>
              </div>
            </div>

            {item.servingNotes && (
              <div className="mt-5 flex items-start gap-2.5 border border-[#DFD4C5] bg-[#EFE7DC]/70 p-4 text-sm text-[#32251F]">
                <Info className="mt-0.5 h-4 w-4 shrink-0 text-[#9F7F52]" />
                <span>{item.servingNotes}</span>
              </div>
            )}

            <div className="mt-5 flex flex-wrap gap-2">
              {item.serviceTypes.map((st) => (
                <span
                  key={st}
                  className="border border-[#DFD4C5] bg-white px-2.5 py-1 text-xs text-[#655C54]"
                >
                  {SERVICE_TYPE_LABELS[st]}
                </span>
              ))}
              {item.tags.map((tag) => (
                <span
                  key={tag}
                  className="border border-[#C4A477]/60 bg-[#F6F1E9] px-2.5 py-1 text-xs text-[#32251F]"
                >
                  #{tag}
                </span>
              ))}
            </div>

            <div className="mt-8">
              <MenuDetailActions item={item} />
            </div>
          </div>
        </div>

        {related.length > 0 && (
          <section className="mt-20 border-t border-[#DFD4C5] pt-14">
            <h2 className="font-editorial text-3xl font-medium text-[#32251F]">
              Menu Terkait Lainnya
            </h2>
            <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {related.map((m) => (
                <MenuCard
                  key={m.id}
                  item={m}
                  categoryName={categoryLookup[m.categoryId]}
                />
              ))}
            </div>
          </section>
        )}
      </div>
    </PublicShell>
  );
}
