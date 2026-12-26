import Link from "next/link";
import {
  ArrowRight,
  Check,
  ChefHat,
  Clock,
  ShieldCheck,
  Sparkles,
  Star,
} from "lucide-react";
import { getPublicCatalogData } from "@/lib/repositories";
import {
  PRICE_UNIT_LABELS,
  PROCESS_STEPS,
  SERVICE_DEFINITIONS,
  SERVICE_TYPE_LABELS,
} from "@/lib/constants";
import { buildCategoryLookup, formatCurrencyIDR } from "@/lib/utils";
import { PublicShell } from "@/components/ui/PublicShell";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { SafeImage } from "@/components/ui/SafeImage";
import { MenuCard } from "@/components/ui/MenuCard";
import { AddToInquiryButton } from "@/components/ui/AddToInquiryButton";
import { FaqAccordion } from "@/components/ui/FaqAccordion";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const { settings, categories, menuItems, packages, serviceAreas, gallery, testimonials, faqs } =
    await getPublicCatalogData();

  const categoryLookup = buildCategoryLookup(categories);
  const featuredMenus = menuItems.filter((m) => m.isFeatured).slice(0, 4);
  const displayMenus = featuredMenus.length > 0 ? featuredMenus : menuItems.slice(0, 4);
  const nasiBoxPackages = packages.filter((p) => p.priceUnit === "per_box").slice(0, 4);
  const featuredPackages = packages.filter((p) => p.isFeatured).slice(0, 3);
  const verifiedTrust = settings.trustIndicators.filter((t) => t.isVerified);
  const previewGallery = gallery.slice(0, 4);
  const previewFaqs = faqs.slice(0, 4);

  return (
    <PublicShell settings={settings}>
      {/* 1. Editorial Hero */}
      <section className="relative overflow-hidden border-b border-[#DFD4C5] bg-[#242321] text-[#F6F1E9]">
        <div className="absolute inset-0">
          <SafeImage
            src={settings.heroImagePath}
            alt={`Jamuan utama ${settings.brandName}`}
            className="h-full w-full object-cover object-center opacity-50"
            priority
          />
          <div className="absolute inset-0 bg-gradient-to-r from-[#242321]/92 via-[#242321]/72 to-[#242321]/30" />
        </div>

        <div className="relative mx-auto max-w-7xl px-4 py-16 sm:px-6 sm:py-24 lg:px-8 lg:py-28">
          <div className="max-w-2xl">
            <p className="mb-4 text-[11px] font-semibold uppercase tracking-[0.26em] text-[#C4A477]">
              {settings.editorialSubtitle}
            </p>
            <h1 className="font-editorial text-4xl font-medium leading-[1.08] tracking-tight text-[#F6F1E9] sm:text-5xl lg:text-6xl">
              {settings.heroHeadline}
            </h1>
            <p className="mt-6 max-w-xl text-base leading-relaxed text-[#E3D9CB] sm:text-lg">
              {settings.heroSubheadline}
            </p>
            <div className="mt-9 flex flex-wrap gap-3">
              <Link href="/menu" className="btn-gold">
                Jelajahi Menu
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                href="/inquiry"
                className="inline-flex items-center justify-center gap-2 border border-[#F6F1E9]/60 px-6 py-3 text-sm font-medium tracking-wide text-[#F6F1E9] transition-colors hover:border-[#C4A477] hover:bg-[#F6F1E9]/10"
              >
                Konsultasi Catering
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* 2. Trust Indicators */}
      {verifiedTrust.length > 0 && (
        <section className="border-b border-[#DFD4C5] bg-[#EFE7DC]">
          <div className="mx-auto grid max-w-7xl grid-cols-2 divide-x divide-[#DFD4C5] px-4 sm:px-6 lg:grid-cols-4 lg:px-8">
            {verifiedTrust.map((item) => (
              <div key={item.id} className="px-4 py-7 text-center">
                <p className="font-editorial text-2xl font-semibold text-[#32251F] sm:text-3xl">
                  {item.value}
                </p>
                <p className="mt-1 text-xs uppercase tracking-[0.14em] text-[#655C54]">
                  {item.label}
                </p>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* 3. About Brand Preview */}
      <section className="border-b border-[#DFD4C5] bg-white">
        <div className="mx-auto grid max-w-7xl items-center gap-10 px-4 py-16 sm:px-6 lg:grid-cols-12 lg:px-8 lg:py-20">
          <div className="lg:col-span-5">
            <div className="aspect-[4/3] overflow-hidden border border-[#DFD4C5] bg-[#EFE7DC]">
              <SafeImage
                src={settings.aboutImagePath}
                alt={`Tentang ${settings.brandName}`}
                className="h-full w-full object-cover"
              />
            </div>
          </div>
          <div className="lg:col-span-7">
            <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-[#9F7F52]">
              TENTANG {settings.brandName.toUpperCase()}
            </p>
            <h2 className="mt-2 font-editorial text-3xl font-medium leading-tight text-[#32251F] sm:text-4xl">
              {settings.aboutHeadline}
            </h2>
            <p className="mt-4 text-sm leading-relaxed text-[#655C54] sm:text-base">
              {settings.aboutStory.split("\n\n")[0]}
            </p>
            <p className="mt-3 text-sm leading-relaxed text-[#655C54]">
              {settings.aboutVision}
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              <Link href="/about" className="btn-primary">
                Kenali {settings.brandName}
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link href="/contact" className="btn-secondary">
                Hubungi Kami
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* 4. Catering by Occasion */}
      <section className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8 lg:py-24">
        <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <SectionHeading
            eyebrow="LAYANAN BERDASARKAN ACARA"
            title="Sajian yang Dirancang Mengikuti Nuansa Momen Anda"
            description="Mulai dari resepsi pernikahan, acara korporat, jamuan keluarga, hingga kebutuhan harian."
          />
          <Link
            href="/services"
            className="inline-flex items-center gap-2 text-sm font-medium text-[#32251F] underline-offset-4 hover:text-[#9F7F52] hover:underline"
          >
            Lihat semua layanan
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {SERVICE_DEFINITIONS.slice(0, 4).map((svc) => (
            <Link
              key={svc.slug}
              href={`/services/${svc.slug}`}
              className="editorial-card group flex flex-col overflow-hidden"
            >
              <div className="aspect-[4/3] overflow-hidden bg-[#EFE7DC]">
                <SafeImage
                  src={svc.imagePath}
                  alt={svc.imageAlt}
                  className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.04]"
                />
              </div>
              <div className="flex flex-1 flex-col p-5">
                <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[#9F7F52]">
                  {svc.eyebrow}
                </p>
                <h3 className="mt-1.5 font-editorial text-2xl font-medium text-[#32251F]">
                  {svc.title}
                </h3>
                <p className="mt-2 flex-1 text-sm leading-relaxed text-[#655C54]">
                  {svc.summary}
                </p>
                <span className="mt-4 inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.14em] text-[#32251F] group-hover:text-[#9F7F52]">
                  Selengkapnya
                  <ArrowRight className="h-3.5 w-3.5" />
                </span>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* 4. Signature Menu Preview */}
      <section className="border-y border-[#DFD4C5] bg-[#EFE7DC]/55">
        <div className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8 lg:py-24">
          <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
            <SectionHeading
              eyebrow="SIGNATURE SELECTION"
              title="Kurasi Menu Pilihan Dapur Kami"
              description="Setiap item dilengkapi basis harga transparan atau keterangan konfirmasi admin sesuai kebutuhan acara."
            />
            <Link href="/menu" className="btn-secondary shrink-0">
              Buka Katalog Lengkap
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {displayMenus.map((item) => (
              <MenuCard
                key={item.id}
                item={item}
                categoryName={categoryLookup[item.categoryId]}
              />
            ))}
          </div>
        </div>
      </section>

      {/* 5. Experience & Process */}
      <section className="bg-[#242321] text-[#F6F1E9]">
        <div className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8 lg:py-24">
          <SectionHeading
            eyebrow="PENGALAMAN & ALUR LAYANAN"
            title="Empat Langkah Terstruktur dari Konsultasi hingga Sajian"
            description="Inquiry Builder membantu Anda menyusun pilihan lebih rapi. Setiap jadwal dikonfirmasi resmi oleh tim admin kami."
            align="center"
            tone="dark"
          />

          <div className="mt-14 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {PROCESS_STEPS.map((step) => (
              <div
                key={step.number}
                className="border border-[#3D3732] bg-[#2C2926] p-6"
              >
                <p className="font-editorial text-4xl font-light text-[#C4A477]">
                  {step.number}
                </p>
                <h3 className="mt-4 font-editorial text-2xl font-medium text-[#F6F1E9]">
                  {step.title}
                </h3>
                <p className="mt-2.5 text-sm leading-relaxed text-[#CFC4B4]">
                  {step.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 6. Featured Packages */}
      <section className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8 lg:py-24">
        <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <SectionHeading
            eyebrow="PAKET UNGGULAN"
            title="Pilihan Paket dengan Komposisi Jelas"
            description="Bandingkan layanan termasuk, minimum tamu, serta batas ketentuan secara terbuka tanpa klaim tersembunyi."
          />
          <Link href="/packages" className="btn-secondary shrink-0">
            Bandingkan Semua Paket
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="mt-12 grid gap-6 lg:grid-cols-3">
          {featuredPackages.map((pkg) => (
            <article key={pkg.id} className="editorial-card flex flex-col overflow-hidden">
              <div className="aspect-[4/3] overflow-hidden bg-[#EFE7DC]">
                <SafeImage
                  src={pkg.imagePath}
                  alt={pkg.imageAlt}
                  className="h-full w-full object-cover"
                />
              </div>
              <div className="flex flex-1 flex-col p-6">
                <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-[#9F7F52]">
                  {SERVICE_TYPE_LABELS[pkg.serviceType]}
                </p>
                <h3 className="mt-1.5 font-editorial text-2xl font-medium text-[#32251F]">
                  {pkg.name}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-[#655C54]">
                  {pkg.description}
                </p>
                <div className="mt-4 border-y border-[#EFE7DC] py-3.5">
                  <p className="font-editorial text-2xl font-semibold text-[#32251F]">
                    {pkg.price !== null ? formatCurrencyIDR(pkg.price) : "Hubungi Kami"}
                  </p>
                  <p className="text-xs text-[#655C54]">
                    {pkg.price !== null ? PRICE_UNIT_LABELS[pkg.priceUnit] : "Harga kustom"} · Min. {pkg.minGuests} tamu
                  </p>
                </div>
                <ul className="mt-4 flex-1 space-y-2 text-sm text-[#32251F]">
                  {pkg.includedServices.slice(0, 3).map((inc) => (
                    <li key={inc} className="flex items-start gap-2">
                      <Check className="mt-0.5 h-4 w-4 shrink-0 text-[#85846D]" />
                      <span>{inc}</span>
                    </li>
                  ))}
                </ul>
                <div className="mt-6">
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
                    className="w-full"
                  />
                </div>
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* 7. Nasi Box Tiers (Benchmark Journey) */}
      {nasiBoxPackages.length > 0 && (
        <section className="border-t border-[#DFD4C5] bg-white">
          <div className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
            <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
              <SectionHeading
                eyebrow="PILIHAN NASI BOX"
                title="Pilih Nasi Box Sesuai Anggaran Acara Anda"
                description="Mulai dari paket hemat hingga eksekutif premium — seluruh harga dan menu dapat diubah langsung melalui Dashboard Admin."
              />
              <Link href="/kalkulator" className="btn-secondary shrink-0">
                Simulasikan di Kalkulator
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
            <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {nasiBoxPackages.map((nb) => (
                <article
                  key={nb.id}
                  className="editorial-card flex flex-col justify-between bg-[#FBF9F6] p-6"
                >
                  <div>
                    <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-[#9F7F52]">
                      Min. {nb.minGuests} box
                    </p>
                    <h3 className="mt-1.5 font-editorial text-2xl font-medium text-[#32251F]">
                      {nb.name.replace("Paket ", "")}
                    </h3>
                    <p className="mt-2 font-editorial text-2xl font-semibold text-[#32251F]">
                      {nb.price !== null ? formatCurrencyIDR(nb.price) : "Hubungi Kami"}
                      <span className="ml-1 font-sans text-xs font-normal text-[#655C54]">
                        / box
                      </span>
                    </p>
                    <p className="mt-2.5 text-xs leading-relaxed text-[#655C54]">
                      {nb.description}
                    </p>
                  </div>
                  <div className="mt-5">
                    <AddToInquiryButton
                      refType="package"
                      refId={nb.id}
                      name={nb.name}
                      slug={nb.slug}
                      imagePath={nb.imagePath}
                      unitPrice={nb.price}
                      priceUnit={nb.priceUnit}
                      minQty={nb.minGuests}
                      label="Pilih Paket"
                      variant="secondary"
                      className="w-full !py-2.5 text-xs"
                    />
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* 8. Inquiry Builder & Kalkulator Highlight Band */}
      <section className="border-y border-[#DFD4C5] bg-[#EFE7DC]">
        <div className="mx-auto grid max-w-7xl items-center gap-10 px-4 py-16 sm:px-6 lg:grid-cols-12 lg:px-8 lg:py-20">
          <div className="lg:col-span-7">
            <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-[#9F7F52]">
              KALKULATOR & INQUIRY BUILDER
            </p>
            <h2 className="mt-3 font-editorial text-3xl font-medium text-[#32251F] sm:text-4xl">
              Hitung Estimasi Sesuai Budget, Kirim Langsung ke Tim Kami
            </h2>
            <p className="mt-4 max-w-xl text-sm leading-relaxed text-[#655C54] sm:text-base">
              Gunakan Kalkulator Catering untuk mencocokkan anggaran per pax dan jumlah tamu, lalu lanjutkan ke Inquiry Builder atau WhatsApp dengan ringkasan otomatis.
            </p>
            <div className="mt-7 flex flex-wrap gap-3">
              <Link href="/kalkulator" className="btn-primary">
                Buka Kalkulator Catering
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link href="/inquiry" className="btn-secondary">
                Susun Inquiry Builder
              </Link>
            </div>
          </div>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3 lg:col-span-5 lg:grid-cols-1">
            {[
              { icon: ChefHat, title: "Lezat & Konsisten", desc: "Menu Nusantara dan fusion diracik dari bahan segar." },
              { icon: ShieldCheck, title: "Higienis & Terjaga", desc: "Kemasan rapi dan penanganan produksi yang terstruktur." },
              { icon: Clock, title: "Tepat Waktu", desc: "Pengiriman terjadwal sesuai konfirmasi operasional admin." },
            ].map((val) => {
              const Icon = val.icon;
              return (
                <div key={val.title} className="flex items-start gap-4 border border-[#DFD4C5] bg-white p-4">
                  <Icon className="mt-0.5 h-5 w-5 shrink-0 text-[#9F7F52]" />
                  <div>
                    <p className="font-editorial text-xl font-medium text-[#32251F]">{val.title}</p>
                    <p className="text-xs leading-relaxed text-[#655C54]">{val.desc}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* 9. Service Areas Preview */}
      {serviceAreas.length > 0 && (
        <section className="mx-auto max-w-7xl px-4 pt-20 sm:px-6 lg:px-8">
          <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
            <SectionHeading
              eyebrow="CAKUPAN PENGIRIMAN"
              title="Melayani Berbagai Wilayah dengan Pengiriman Terjadwal"
              description="Nama wilayah, tarif ongkir, dan minimum order dapat langsung disesuaikan melalui Admin Dashboard."
            />
            <Link
              href="/service-areas"
              className="inline-flex items-center gap-2 text-sm font-medium text-[#32251F] hover:text-[#9F7F52]"
            >
              Detail area & ongkir
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
          <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {serviceAreas.slice(0, 4).map((area) => (
              <div key={area.id} className="border border-[#DFD4C5] bg-white p-5">
                <p className="font-editorial text-xl font-medium text-[#32251F]">
                  {area.region}
                </p>
                <p className="mt-2 text-xs text-[#655C54]">
                  Ongkir:{" "}
                  <strong className="text-[#32251F]">
                    {area.deliveryFee !== null
                      ? formatCurrencyIDR(area.deliveryFee)
                      : "Konfirmasi admin"}
                  </strong>
                </p>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* 8. Gallery Preview */}
      {previewGallery.length > 0 && (
        <section className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8 lg:py-24">
          <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
            <SectionHeading
              eyebrow="GALERI & KONSEP VISUAL"
              title="Inspirasi Penataan Meja & Hidangan"
              description="Ilustrasi visual untuk presentasi demo — dapat diganti dengan dokumentasi acara asli melalui folder /public/images/gallery/."
            />
            <Link
              href="/gallery"
              className="inline-flex items-center gap-2 text-sm font-medium text-[#32251F] hover:text-[#9F7F52]"
            >
              Lihat seluruh galeri
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
          <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {previewGallery.map((g) => (
              <Link
                key={g.id}
                href="/gallery"
                className="group relative aspect-[4/3] overflow-hidden border border-[#DFD4C5] bg-[#EFE7DC]"
              >
                <SafeImage
                  src={g.imagePath}
                  alt={g.imageAlt}
                  className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#242321]/80 via-transparent to-transparent" />
                <div className="absolute bottom-0 left-0 right-0 p-4 text-[#F6F1E9]">
                  <p className="text-[10px] uppercase tracking-[0.16em] text-[#C4A477]">{g.category}</p>
                  <p className="font-editorial text-lg font-medium">{g.title}</p>
                </div>
              </Link>
            ))}
          </div>
        </section>
      )}

      {/* 9. Testimonials Preview */}
      {testimonials.length > 0 && (
        <section className="border-y border-[#DFD4C5] bg-[#EFE7DC]/55">
          <div className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
            <SectionHeading
              eyebrow="CERITA & ULASAN"
              title="Kesan Pelanggan terhadap Layanan Kami"
              description="Pada mode demo ini, testimoni di bawah adalah placeholder contoh yang dapat diedit atau disembunyikan dari Dashboard Admin."
              align="center"
            />
            <div className="mt-12 grid gap-6 md:grid-cols-3">
              {testimonials.slice(0, 3).map((t) => (
                <blockquote
                  key={t.id}
                  className="flex flex-col justify-between border border-[#DFD4C5] bg-white p-6"
                >
                  <div>
                    <div className="mb-3 flex items-center justify-between">
                      <div className="flex gap-0.5 text-[#C4A477]">
                        {Array.from({ length: t.rating ?? 5 }).map((_, i) => (
                          <Star key={i} className="h-4 w-4 fill-current" />
                        ))}
                      </div>
                      {t.isDemoData && (
                        <span className="border border-[#DFD4C5] bg-[#F6F1E9] px-2 py-0.5 text-[10px] uppercase tracking-wider text-[#655C54]">
                          Demo
                        </span>
                      )}
                    </div>
                    <p className="font-editorial text-xl italic leading-relaxed text-[#32251F]">
                      “{t.reviewText}”
                    </p>
                  </div>
                  <footer className="mt-5 border-t border-[#EFE7DC] pt-3">
                    <p className="text-sm font-semibold text-[#32251F]">{t.displayName}</p>
                    <p className="text-xs text-[#655C54]">{t.eventType}</p>
                  </footer>
                </blockquote>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* 10. FAQ Preview */}
      <section className="mx-auto max-w-4xl px-4 py-20 sm:px-6 lg:px-8">
        <SectionHeading
          eyebrow="TANYA JAWAB"
          title="Pertanyaan yang Sering Diajukan"
          align="center"
        />
        <div className="mt-10">
          <FaqAccordion items={previewFaqs} />
        </div>
        <div className="mt-8 text-center">
          <Link href="/faq" className="btn-secondary">
            Lihat Semua FAQ
          </Link>
        </div>
      </section>

      {/* 11. Final CTA */}
      <section className="border-t border-[#3A3531] bg-[#32251F] text-[#F6F1E9]">
        <div className="mx-auto max-w-4xl px-4 py-20 text-center sm:px-6 lg:px-8">
          <Sparkles className="mx-auto mb-4 h-6 w-6 text-[#C4A477]" />
          <h2 className="font-editorial text-3xl font-medium sm:text-5xl">
            {settings.ctaHeadline}
          </h2>
          <p className="mx-auto mt-4 max-w-xl text-sm leading-relaxed text-[#E3D9CB] sm:text-base">
            {settings.ctaSubheadline}
          </p>
          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <Link href="/inquiry" className="btn-gold">
              Buat Inquiry Sekarang
              <ArrowRight className="h-4 w-4" />
            </Link>
            <Link
              href="/contact"
              className="inline-flex items-center justify-center border border-[#F6F1E9]/50 px-6 py-3 text-sm font-medium text-[#F6F1E9] hover:border-[#C4A477]"
            >
              Hubungi Tim Kami
            </Link>
          </div>
        </div>
      </section>
    </PublicShell>
  );
}
