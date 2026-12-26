import Link from "next/link";
import { Clock, Instagram, Mail, MapPin, MessageCircle, Phone } from "lucide-react";
import { getPublicCatalogData } from "@/lib/repositories";
import { normalizeIndonesianPhone } from "@/lib/pricing";
import { PublicShell } from "@/components/ui/PublicShell";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { InquiryBuilderClient } from "@/components/inquiry/InquiryBuilderClient";

export const dynamic = "force-dynamic";

export default async function ContactPage() {
  const { settings } = await getPublicCatalogData();
  const { whatsapp } = normalizeIndonesianPhone(settings.whatsappNumber);

  return (
    <PublicShell settings={settings}>
      <section className="border-b border-[#DFD4C5] bg-[#EFE7DC]/60">
        <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8 lg:py-16">
          <SectionHeading
            eyebrow="KONTAK & KONSULTASI"
            title={`Hubungi ${settings.brandName}`}
            description="Seluruh informasi kontak, alamat, jam operasional, dan nomor WhatsApp di halaman ini dapat langsung diperbarui melalui Dashboard Admin."
          />
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="mb-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          <div className="editorial-card p-6">
            <Phone className="h-5 w-5 text-[#9F7F52]" />
            <h2 className="mt-3 font-editorial text-xl text-[#32251F]">Telepon & WhatsApp</h2>
            <p className="mt-1 text-sm text-[#655C54]">{settings.phoneDisplay}</p>
            <a
              href={`https://wa.me/${whatsapp}`}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-3 inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.14em] text-[#32251F] hover:text-[#9F7F52]"
            >
              <MessageCircle className="h-3.5 w-3.5" />
              Chat WhatsApp
            </a>
          </div>

          <div className="editorial-card p-6">
            <Mail className="h-5 w-5 text-[#9F7F52]" />
            <h2 className="mt-3 font-editorial text-xl text-[#32251F]">Email</h2>
            <a href={`mailto:${settings.email}`} className="mt-1 block break-all text-sm text-[#655C54] hover:text-[#32251F]">
              {settings.email}
            </a>
          </div>

          <div className="editorial-card p-6">
            <Clock className="h-5 w-5 text-[#9F7F52]" />
            <h2 className="mt-3 font-editorial text-xl text-[#32251F]">Jam Operasional</h2>
            <p className="mt-1 text-sm text-[#655C54]">{settings.operatingHours}</p>
          </div>

          <div className="editorial-card p-6">
            <Instagram className="h-5 w-5 text-[#9F7F52]" />
            <h2 className="mt-3 font-editorial text-xl text-[#32251F]">Media Sosial</h2>
            <p className="mt-1 text-sm text-[#655C54]">{settings.instagramHandle || "-"}</p>
          </div>
        </div>

        <div className="mb-14 grid gap-6 border border-[#DFD4C5] bg-white p-6 md:grid-cols-2">
          <div className="flex items-start gap-3">
            <MapPin className="mt-1 h-5 w-5 shrink-0 text-[#9F7F52]" />
            <div>
              <h2 className="font-editorial text-2xl text-[#32251F]">Alamat Dapur / Kantor</h2>
              <p className="mt-2 text-sm leading-relaxed text-[#655C54]">{settings.address}</p>
              <Link href="/service-areas" className="mt-3 inline-block text-xs font-semibold uppercase tracking-[0.14em] text-[#9F7F52] hover:underline">
                Lihat Cakupan Wilayah Pengiriman →
              </Link>
            </div>
          </div>
          <div className="flex min-h-[160px] flex-col items-center justify-center border border-dashed border-[#C4A477] bg-[#F6F1E9] p-6 text-center">
            <MapPin className="h-6 w-6 text-[#9F7F52]" />
            <p className="mt-2 font-editorial text-lg text-[#32251F]">{settings.mapsEmbedLabel}</p>
            <p className="mt-1 text-xs text-[#655C54]">
              Pin peta interaktif Google Maps dapat dipasang setelah alamat resmi client dikonfirmasi.
            </p>
          </div>
        </div>

        <SectionHeading
          eyebrow="FORM KONSULTASI LANGSUNG"
          title="Kirim Pesan atau Rencana Acara Anda"
          className="mb-8"
        />
        <InquiryBuilderClient settings={settings} sourcePage="/contact" />
      </section>
    </PublicShell>
  );
}
