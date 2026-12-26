"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ChevronDown, Menu, ShoppingBag, X } from "lucide-react";
import { SERVICE_DEFINITIONS } from "@/lib/constants";
import type { BusinessSettings } from "@/lib/types";
import { useInquiryCart } from "@/components/providers/InquiryProvider";
import { SafeImage } from "./SafeImage";
import { cn } from "@/lib/utils";

interface SiteHeaderProps {
  settings: BusinessSettings;
}

const NAV_LINKS = [
  { href: "/menu", label: "Menu" },
  { href: "/packages", label: "Paket" },
  { href: "/kalkulator", label: "Kalkulator" },
  { href: "/gallery", label: "Galeri" },
  { href: "/about", label: "Tentang" },
  { href: "/faq", label: "FAQ" },
  { href: "/contact", label: "Kontak" },
];

export function SiteHeader({ settings }: SiteHeaderProps) {
  const pathname = usePathname();
  const { totalLineCount, hydrated } = useInquiryCart();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [servicesOpen, setServicesOpen] = useState(false);

  const isServicesActive = pathname?.startsWith("/services");

  return (
    <header className="sticky top-0 z-40 border-b border-[#DFD4C5] bg-[#F6F1E9]/95 backdrop-blur-sm">
      {settings.showDemoBanner && (
        <div className="bg-[#242321] px-4 py-1.5 text-center text-[11px] tracking-wide text-[#EFE7DC]">
          <span>{settings.demoBannerText} </span>
          <Link
            href="/admin"
            className="ml-1 inline-block border-b border-[#C4A477] font-medium text-[#C4A477] hover:text-[#E2C89F]"
          >
            Buka Admin →
          </Link>
        </div>
      )}

      <div className="mx-auto flex h-20 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
        {/* Brand Logo */}
        <Link
          href="/"
          className="flex shrink-0 items-center gap-3 focus:outline-none"
          aria-label={`Beranda ${settings.brandName}`}
        >
          <div className="flex h-12 w-12 items-center justify-center overflow-hidden rounded-full border border-[#C4A477]/70 bg-white p-0.5 shadow-sm">
            <SafeImage
              src={settings.logoPath}
              alt={`Logo ${settings.brandName}`}
              className="h-full w-full object-contain"
              priority
            />
          </div>
          <div className="flex flex-col leading-tight">
            <span className="font-editorial text-xl font-semibold tracking-wide text-[#32251F] sm:text-2xl">
              {settings.brandName}
            </span>
            <span className="hidden text-[10px] font-medium uppercase tracking-[0.18em] text-[#655C54] sm:block">
              {settings.tagline}
            </span>
          </div>
        </Link>

        {/* Desktop Nav */}
        <nav
          aria-label="Navigasi utama"
          className="hidden items-center gap-4 xl:gap-6 lg:flex"
        >
          <div
            className="relative"
            onMouseEnter={() => setServicesOpen(true)}
            onMouseLeave={() => setServicesOpen(false)}
          >
            <button
              type="button"
              onClick={() => setServicesOpen((v) => !v)}
              aria-expanded={servicesOpen}
              className={cn(
                "flex items-center gap-1 py-2 text-sm tracking-wide transition-colors",
                isServicesActive
                  ? "font-semibold text-[#32251F]"
                  : "text-[#655C54] hover:text-[#32251F]"
              )}
            >
              Layanan
              <ChevronDown className="h-3.5 w-3.5" />
            </button>
            {servicesOpen && (
              <div className="absolute left-0 top-full w-64 border border-[#DFD4C5] bg-[#FFFFFF] p-2 shadow-lg">
                <Link
                  href="/services"
                  onClick={() => setServicesOpen(false)}
                  className="block border-b border-[#EFE7DC] px-3 py-2 text-xs font-semibold uppercase tracking-[0.16em] text-[#9F7F52] hover:bg-[#F6F1E9]"
                >
                  Semua Layanan
                </Link>
                {SERVICE_DEFINITIONS.map((svc) => (
                  <Link
                    key={svc.slug}
                    href={`/services/${svc.slug}`}
                    onClick={() => setServicesOpen(false)}
                    className={cn(
                      "block px-3 py-2 text-sm transition-colors hover:bg-[#F6F1E9]",
                      pathname === `/services/${svc.slug}`
                        ? "font-semibold text-[#32251F]"
                        : "text-[#655C54]"
                    )}
                  >
                    {svc.title}
                  </Link>
                ))}
              </div>
            )}
          </div>

          {NAV_LINKS.map((link) => {
            const active =
              pathname === link.href || pathname?.startsWith(`${link.href}/`);
            return (
              <Link
                key={link.href}
                href={link.href}
                className={cn(
                  "relative py-2 text-sm tracking-wide transition-colors",
                  active
                    ? "font-semibold text-[#32251F]"
                    : "text-[#655C54] hover:text-[#32251F]"
                )}
              >
                {link.label}
                {active && (
                  <span className="absolute bottom-0 left-0 right-0 h-[1.5px] bg-[#C4A477]" />
                )}
              </Link>
            );
          })}
        </nav>

        {/* Actions */}
        <div className="flex items-center gap-2 sm:gap-3">
          <Link
            href="/inquiry"
            aria-label="Buka Inquiry Builder"
            className="relative inline-flex items-center gap-2 border border-[#DFD4C5] bg-white px-3 py-2 text-sm font-medium text-[#32251F] transition-colors hover:border-[#C4A477]"
          >
            <ShoppingBag className="h-4 w-4 text-[#9F7F52]" />
            <span className="hidden sm:inline">Inquiry</span>
            {hydrated && totalLineCount > 0 && (
              <span className="inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-[#32251F] px-1 text-[11px] font-semibold text-[#F6F1E9]">
                {totalLineCount}
              </span>
            )}
          </Link>

          <Link href="/inquiry" className="btn-primary hidden !px-4 !py-2.5 text-xs uppercase tracking-[0.12em] md:inline-flex">
            Konsultasi Sekarang
          </Link>

          <button
            type="button"
            onClick={() => setMobileOpen((v) => !v)}
            aria-label={mobileOpen ? "Tutup menu navigasi" : "Buka menu navigasi"}
            aria-expanded={mobileOpen}
            className="inline-flex h-10 w-10 items-center justify-center border border-[#DFD4C5] bg-white text-[#32251F] lg:hidden"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="border-t border-[#DFD4C5] bg-[#F6F1E9] px-4 py-5 lg:hidden">
          <nav aria-label="Navigasi seluler" className="flex flex-col gap-1">
            <Link
              href="/services"
              onClick={() => setMobileOpen(false)}
              className="px-2 py-2.5 text-sm font-semibold text-[#32251F]"
            >
              Layanan Catering
            </Link>
            <div className="mb-2 ml-3 flex flex-col border-l border-[#C4A477]/50 pl-3">
              {SERVICE_DEFINITIONS.map((svc) => (
                <Link
                  key={svc.slug}
                  href={`/services/${svc.slug}`}
                  onClick={() => setMobileOpen(false)}
                  className="py-1.5 text-sm text-[#655C54] hover:text-[#32251F]"
                >
                  {svc.title}
                </Link>
              ))}
            </div>
            {NAV_LINKS.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                onClick={() => setMobileOpen(false)}
                className="border-t border-[#EFE7DC] px-2 py-2.5 text-sm font-medium text-[#32251F]"
              >
                {link.label}
              </Link>
            ))}
            <Link
              href="/service-areas"
              onClick={() => setMobileOpen(false)}
              className="border-t border-[#EFE7DC] px-2 py-2.5 text-sm font-medium text-[#32251F]"
            >
              Area Layanan
            </Link>
            <Link
              href="/admin"
              onClick={() => setMobileOpen(false)}
              className="border-t border-[#EFE7DC] px-2 py-2.5 text-sm font-medium text-[#9F7F52]"
            >
              Dashboard Admin
            </Link>
            <Link
              href="/inquiry"
              onClick={() => setMobileOpen(false)}
              className="btn-primary mt-3 w-full text-center text-xs uppercase tracking-[0.12em]"
            >
              Konsultasi Sekarang
            </Link>
          </nav>
        </div>
      )}
    </header>
  );
}
