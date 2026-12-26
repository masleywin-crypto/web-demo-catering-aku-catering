import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { SERVICE_DEFINITIONS } from "@/lib/constants";
import { getPublicCatalogData } from "@/lib/repositories";
import { PublicShell } from "@/components/ui/PublicShell";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { SafeImage } from "@/components/ui/SafeImage";

export const dynamic = "force-dynamic";

export default async function ServicesPage() {
  const { settings } = await getPublicCatalogData();

  return (
    <PublicShell settings={settings}>
      <section className="border-b border-[#DFD4C5] bg-[#EFE7DC]/60">
        <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8 lg:py-16">
          <SectionHeading
            eyebrow="LAYANAN KAMI"
            title="Catering Fleksibel untuk Setiap Skala & Jenis Acara"
            description="Pilih layanan untuk melihat format penyajian yang tersedia, menu relevan, paket terkait, serta panduan minimum tamu."
          />
        </div>
      </section>

      <section className="mx-auto max-w-7xl space-y-10 px-4 py-14 sm:px-6 lg:px-8 lg:py-16">
        {SERVICE_DEFINITIONS.map((svc, idx) => (
          <article
            key={svc.slug}
            className="editorial-card grid overflow-hidden lg:grid-cols-12"
          >
            <div
              className={`aspect-[4/3] overflow-hidden bg-[#EFE7DC] lg:col-span-5 lg:aspect-auto ${
                idx % 2 === 1 ? "lg:order-2" : ""
              }`}
            >
              <SafeImage
                src={svc.imagePath}
                alt={svc.imageAlt}
                className="h-full w-full object-cover"
              />
            </div>
            <div className="flex flex-col justify-center p-7 sm:p-10 lg:col-span-7">
              <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#9F7F52]">
                {svc.eyebrow}
              </p>
              <h2 className="mt-2 font-editorial text-3xl font-medium text-[#32251F] sm:text-4xl">
                {svc.title}
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-[#655C54] sm:text-base">
                {svc.description}
              </p>
              <div className="mt-5 flex flex-wrap gap-2">
                {svc.formats.map((fmt) => (
                  <span
                    key={fmt}
                    className="border border-[#DFD4C5] bg-[#F6F1E9] px-3 py-1 text-xs text-[#32251F]"
                  >
                    {fmt}
                  </span>
                ))}
              </div>
              <p className="mt-4 text-xs text-[#655C54]">{svc.minGuestNote}</p>
              <div className="mt-6 flex flex-wrap gap-3">
                <Link href={`/services/${svc.slug}`} className="btn-primary">
                  Lihat Detail Layanan
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <Link href="/inquiry" className="btn-secondary">
                  Konsultasi Acara
                </Link>
              </div>
            </div>
          </article>
        ))}
      </section>
    </PublicShell>
  );
}
