import Link from "next/link";
import { Instagram, Mail, MapPin, Phone, Clock, ShieldCheck } from "lucide-react";
import type { BusinessSettings } from "@/lib/types";
import { normalizeIndonesianPhone } from "@/lib/pricing";
import { SafeImage } from "./SafeImage";

interface SiteFooterProps {
  settings: BusinessSettings;
}

export function SiteFooter({ settings }: SiteFooterProps) {
  const { whatsapp } = normalizeIndonesianPhone(settings.whatsappNumber);

  return (
    <footer className="bg-[#242321] text-[#EFE7DC]">
      <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="grid gap-12 md:grid-cols-2 lg:grid-cols-4">
          {/* Brand */}
          <div>
            <div className="mb-4 flex items-center gap-3">
              <div className="flex h-12 w-12 items-center justify-center overflow-hidden rounded-full border border-[#C4A477] bg-white p-0.5">
                <SafeImage
                  src={settings.logoPath}
                  alt={`Logo ${settings.brandName}`}
                  className="h-full w-full object-contain"
                />
              </div>
              <div>
                <p className="font-editorial text-2xl font-semibold text-[#F6F1E9]">
                  {settings.brandName}
                </p>
                <p className="text-[11px] uppercase tracking-[0.16em] text-[#C4A477]">
                  {settings.editorialSubtitle}
                </p>
              </div>
            </div>
            <p className="text-sm leading-relaxed text-[#CFC4B4]">
              {settings.tagline}. Menghadirkan sajian catering yang hangat, tertata, dan dapat disesuaikan untuk berbagai acara.
            </p>
            <div className="mt-5 flex items-center gap-2 text-xs text-[#C4A477]">
              <ShieldCheck className="h-4 w-4 shrink-0" />
              <span>Seluruh kontak & konten dapat diubah via Admin</span>
            </div>
          </div>

          {/* Navigation */}
          <div>
            <h3 className="mb-4 text-xs font-semibold uppercase tracking-[0.18em] text-[#C4A477]">
              Navigasi
            </h3>
            <ul className="space-y-2.5 text-sm text-[#DDD3C5]">
              <li><Link href="/services" className="hover:text-[#C4A477]">Layanan Catering</Link></li>
              <li><Link href="/menu" className="hover:text-[#C4A477]">Katalog Menu</Link></li>
              <li><Link href="/packages" className="hover:text-[#C4A477]">Paket & Perbandingan</Link></li>
              <li><Link href="/kalkulator" className="hover:text-[#C4A477]">Kalkulator Catering</Link></li>
              <li><Link href="/gallery" className="hover:text-[#C4A477]">Galeri & Portofolio</Link></li>
              <li><Link href="/service-areas" className="hover:text-[#C4A477]">Area Layanan</Link></li>
              <li><Link href="/inquiry" className="hover:text-[#C4A477]">Inquiry Builder</Link></li>
            </ul>
          </div>

          {/* Info & Legal */}
          <div>
            <h3 className="mb-4 text-xs font-semibold uppercase tracking-[0.18em] text-[#C4A477]">
              Informasi
            </h3>
            <ul className="space-y-2.5 text-sm text-[#DDD3C5]">
              <li><Link href="/about" className="hover:text-[#C4A477]">Tentang Kami</Link></li>
              <li><Link href="/faq" className="hover:text-[#C4A477]">Pertanyaan Umum (FAQ)</Link></li>
              <li><Link href="/contact" className="hover:text-[#C4A477]">Hubungi Kami</Link></li>
              <li><Link href="/privacy" className="hover:text-[#C4A477]">Kebijakan Privasi</Link></li>
              <li><Link href="/terms" className="hover:text-[#C4A477]">Syarat & Ketentuan</Link></li>
              <li>
                <Link href="/admin" className="text-[#C4A477] hover:underline">
                  Dashboard Admin
                </Link>
              </li>
            </ul>
          </div>

          {/* Contact */}
          <div>
            <h3 className="mb-4 text-xs font-semibold uppercase tracking-[0.18em] text-[#C4A477]">
              Kontak & Lokasi
            </h3>
            <ul className="space-y-3 text-sm text-[#DDD3C5]">
              <li className="flex items-start gap-2.5">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#C4A477]" />
                <span>{settings.address}</span>
              </li>
              <li className="flex items-center gap-2.5">
                <Phone className="h-4 w-4 shrink-0 text-[#C4A477]" />
                <a
                  href={`https://wa.me/${whatsapp}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-[#C4A477]"
                >
                  {settings.phoneDisplay}
                </a>
              </li>
              <li className="flex items-center gap-2.5">
                <Mail className="h-4 w-4 shrink-0 text-[#C4A477]" />
                <a href={`mailto:${settings.email}`} className="hover:text-[#C4A477]">
                  {settings.email}
                </a>
              </li>
              <li className="flex items-center gap-2.5">
                <Clock className="h-4 w-4 shrink-0 text-[#C4A477]" />
                <span>{settings.operatingHours}</span>
              </li>
              {settings.instagramHandle && (
                <li className="flex items-center gap-2.5">
                  <Instagram className="h-4 w-4 shrink-0 text-[#C4A477]" />
                  <span>{settings.instagramHandle}</span>
                </li>
              )}
            </ul>
          </div>
        </div>

        <div className="mt-12 flex flex-col items-center justify-between gap-4 border-t border-[#3A3531] pt-6 text-xs text-[#B5A99B] sm:flex-row">
          <p>
            © {new Date().getFullYear()} {settings.brandName}. Seluruh hak cipta dilindungi.
          </p>
          <p>
            Platform Demo Phase 1 MVP — Mubarok Web Development
          </p>
        </div>
      </div>
    </footer>
  );
}
