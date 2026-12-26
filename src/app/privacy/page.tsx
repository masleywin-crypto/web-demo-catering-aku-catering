import { getPublicCatalogData } from "@/lib/repositories";
import { PublicShell } from "@/components/ui/PublicShell";
import { SectionHeading } from "@/components/ui/SectionHeading";

export const dynamic = "force-dynamic";

export default async function PrivacyPage() {
  const { settings } = await getPublicCatalogData();

  return (
    <PublicShell settings={settings}>
      <section className="mx-auto max-w-3xl px-4 py-16 sm:px-6 lg:px-8">
        <SectionHeading eyebrow="DOKUMEN LEGAL (DRAFT)" title="Kebijakan Privasi" />
        <div className="mt-8 space-y-5 border border-[#DFD4C5] bg-white p-6 text-sm leading-relaxed text-[#32251F] sm:p-8">
          <p>{settings.privacyIntro}</p>
          <h2 className="pt-2 font-editorial text-2xl font-medium">Data yang Dikumpulkan</h2>
          <p className="text-[#655C54]">
            Saat Anda mengirimkan form inquiry, kami menyimpan nama, nomor telepon/WhatsApp, email (opsional), jenis acara, tanggal acara, lokasi, jumlah tamu, catatan, serta snapshot menu/paket yang dipilih.
          </p>
          <h2 className="pt-2 font-editorial text-2xl font-medium">Penggunaan Data</h2>
          <p className="text-[#655C54]">
            Data digunakan semata-mata untuk menindaklanjuti permintaan penawaran, koordinasi jadwal, serta komunikasi operasional terkait layanan catering {settings.brandName}.
          </p>
          <h2 className="pt-2 font-editorial text-2xl font-medium">Kontak Penghapusan / Koreksi Data</h2>
          <p className="text-[#655C54]">
            Untuk permintaan pembaruan atau penghapusan data pribadi, hubungi kami melalui email{" "}
            <strong className="text-[#32251F]">{settings.email}</strong> atau WhatsApp{" "}
            <strong className="text-[#32251F]">{settings.phoneDisplay}</strong>.
          </p>
        </div>
      </section>
    </PublicShell>
  );
}
