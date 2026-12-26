import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, Check } from "lucide-react";
import { PRICE_UNIT_LABELS, SERVICE_DEFINITIONS } from "@/lib/constants";
import { getPublicCatalogData } from "@/lib/repositories";
import { buildCategoryLookup, formatCurrencyIDR } from "@/lib/utils";
import { PublicShell } from "@/components/ui/PublicShell";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { SafeImage } from "@/components/ui/SafeImage";
import { MenuCard } from "@/components/ui/MenuCard";
import { AddToInquiryButton } from "@/components/ui/AddToInquiryButton";
import { FaqAccordion } from "@/components/ui/FaqAccordion";

export const dynamic = "force-dynamic";

export default async function ServiceDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const service = SERVICE_DEFINITIONS.find((s) => s.slug === slug);
  if (!service) {
    notFound();
  }

  const { settings, categories, menuItems, packages, gallery, faqs } =
    await getPublicCatalogData();

  const categoryLookup = buildCategoryLookup(categories);
  const relatedMenus = menuItems.filter((m) => m.serviceTypes.includes(service.slug));
  const relatedPackages = packages.filter((p) => p.serviceType === service.slug);
  const relatedGallery = gallery.filter(
    (g) => g.category.toLowerCase() === service.galleryCategory.toLowerCase()
  );

  return (
    <PublicShell settings={settings}>
      <section className="border-b border-[#DFD4C5] bg-[#242321] text-[#F6F1E9]">
        <div className="mx-auto grid max-w-7xl items-center gap-10 px-4 py-16 sm:px-6 lg:grid-cols-12 lg:px-8 lg:py-20">
          <div className="lg:col-span-6">
            <Link
              href="/services"
              className="mb-6 inline-flex items-center gap-2 text-xs uppercase tracking-[0.16em] text-[#C4A477] hover:underline"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              Semua Layanan
            </Link>
            <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-[#C4A477]">
              {service.eyebrow}
            </p>
            <h1 className="mt-2 font-editorial text-4xl font-medium leading-tight sm:text-5xl">
              {service.title}
            </h1>
            <p className="mt-4 text-base leading-relaxed text-[#E3D9CB]">
              {service.description}
            </p>
            <p className="mt-4 text-xs text-[#C4A477]">{service.minGuestNote}</p>
            <div className="mt-7 flex flex-wrap gap-3">
              <Link href="/inquiry" className="btn-gold">
                Konsultasi {service.shortTitle}
              </Link>
              <Link
                href="/menu"
                className="inline-flex items-center justify-center border border-[#F6F1E9]/50 px-5 py-3 text-sm text-[#F6F1E9] hover:border-[#C4A477]"
              >
                Jelajahi Menu
              </Link>
            </div>
          </div>
          <div className="lg:col-span-6">
            <div className="aspect-[4/3] overflow-hidden border border-[#443C36]">
              <SafeImage
                src={service.imagePath}
                alt={service.imageAlt}
                className="h-full w-full object-cover"
                priority
              />
            </div>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="grid gap-6 md:grid-cols-2">
          <div className="border border-[#DFD4C5] bg-white p-6">
            <h2 className="font-editorial text-2xl font-medium text-[#32251F]">
              Format Penyajian Tersedia
            </h2>
            <ul className="mt-4 space-y-2.5 text-sm text-[#32251F]">
              {service.formats.map((f) => (
                <li key={f} className="flex items-start gap-2.5">
                  <Check className="mt-0.5 h-4 w-4 shrink-0 text-[#85846D]" />
                  <span>{f}</span>
                </li>
              ))}
            </ul>
          </div>
          <div className="border border-[#DFD4C5] bg-white p-6">
            <h2 className="font-editorial text-2xl font-medium text-[#32251F]">
              Cocok untuk Berbagai Momen
            </h2>
            <ul className="mt-4 space-y-2.5 text-sm text-[#32251F]">
              {service.idealFor.map((i) => (
                <li key={i} className="flex items-start gap-2.5">
                  <Check className="mt-0.5 h-4 w-4 shrink-0 text-[#C4A477]" />
                  <span>{i}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {relatedMenus.length > 0 && (
        <section className="border-t border-[#DFD4C5] bg-[#EFE7DC]/55">
          <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
            <SectionHeading
              eyebrow="REKOMENDASI MENU"
              title={`Menu Relevan untuk ${service.title}`}
            />
            <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {relatedMenus.slice(0, 4).map((m) => (
                <MenuCard
                  key={m.id}
                  item={m}
                  categoryName={categoryLookup[m.categoryId]}
                />
              ))}
            </div>
          </div>
        </section>
      )}

      {relatedPackages.length > 0 && (
        <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
          <SectionHeading
            eyebrow="PAKET TERKAIT"
            title={`Pilihan Paket ${service.shortTitle}`}
          />
          <div className="mt-8 grid gap-6 md:grid-cols-2">
            {relatedPackages.map((pkg) => (
              <div key={pkg.id} className="editorial-card flex flex-col p-6">
                <h3 className="font-editorial text-2xl font-medium text-[#32251F]">
                  {pkg.name}
                </h3>
                <p className="mt-2 text-sm text-[#655C54]">{pkg.description}</p>
                <p className="mt-4 font-editorial text-2xl font-semibold text-[#32251F]">
                  {pkg.price !== null ? formatCurrencyIDR(pkg.price) : "Hubungi Kami"}{" "}
                  <span className="text-sm font-normal text-[#655C54]">
                    {pkg.price !== null ? PRICE_UNIT_LABELS[pkg.priceUnit] : ""} · Min. {pkg.minGuests} tamu
                  </span>
                </p>
                <div className="mt-5">
                  <AddToInquiryButton
                    refType="package"
                    refId={pkg.id}
                    name={pkg.name}
                    slug={pkg.slug}
                    imagePath={pkg.imagePath}
                    unitPrice={pkg.price}
                    priceUnit={pkg.priceUnit}
                    minQty={pkg.priceUnit === "per_package" ? 1 : pkg.minGuests}
                    label="Pilih Paket Ini"
                  />
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {relatedGallery.length > 0 && (
        <section className="border-t border-[#DFD4C5] bg-[#EFE7DC]/40">
          <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
            <SectionHeading eyebrow="INSPIRASI VISUAL" title="Galeri Terkait" />
            <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {relatedGallery.map((g) => (
                <div key={g.id} className="overflow-hidden border border-[#DFD4C5] bg-white">
                  <div className="aspect-[4/3] overflow-hidden">
                    <SafeImage
                      src={g.imagePath}
                      alt={g.imageAlt}
                      className="h-full w-full object-cover"
                    />
                  </div>
                  <div className="p-4">
                    <p className="font-editorial text-xl text-[#32251F]">{g.title}</p>
                    <p className="mt-1 text-xs text-[#655C54]">{g.caption}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      <section className="mx-auto max-w-4xl px-4 py-16 sm:px-6 lg:px-8">
        <SectionHeading eyebrow="TANYA JAWAB" title="Informasi Pemesanan" align="center" />
        <div className="mt-8">
          <FaqAccordion items={faqs.slice(0, 3)} />
        </div>
      </section>
    </PublicShell>
  );
}
