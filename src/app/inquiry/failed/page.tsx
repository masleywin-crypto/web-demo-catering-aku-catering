import Link from "next/link";
import { AlertTriangle, MessageCircle, RotateCcw } from "lucide-react";
import { getPublicCatalogData } from "@/lib/repositories";
import { normalizeIndonesianPhone } from "@/lib/pricing";
import { PublicShell } from "@/components/ui/PublicShell";

export const dynamic = "force-dynamic";

export default async function InquiryFailedPage() {
  const { settings } = await getPublicCatalogData();
  const { whatsapp } = normalizeIndonesianPhone(settings.whatsappNumber);

  return (
    <PublicShell settings={settings}>
      <div className="mx-auto flex max-w-xl flex-col items-center px-4 py-24 text-center">
        <AlertTriangle className="h-12 w-12 text-[#8C2D24]" />
        <p className="mt-4 text-[11px] font-semibold uppercase tracking-[0.22em] text-[#8C2D24]">
          PENGIRIMAN BELUM BERHASIL
        </p>
        <h1 className="mt-2 font-editorial text-4xl font-medium text-[#32251F]">
          Terjadi Kendala Koneksi
        </h1>
        <p className="mt-3 text-sm leading-relaxed text-[#655C54]">
          Maaf, inquiry Anda belum berhasil disimpan ke server. Pilihan menu Anda tetap tersimpan di Inquiry Builder — silakan coba kirim kembali atau hubungi tim kami langsung via WhatsApp.
        </p>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <Link href="/inquiry" className="btn-primary">
            <RotateCcw className="h-4 w-4" />
            Coba Kembali
          </Link>
          <a
            href={`https://wa.me/${whatsapp}`}
            target="_blank"
            rel="noopener noreferrer"
            className="btn-secondary"
          >
            <MessageCircle className="h-4 w-4" />
            Hubungi via WhatsApp
          </a>
        </div>
      </div>
    </PublicShell>
  );
}
