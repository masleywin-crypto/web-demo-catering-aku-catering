import { getPublicCatalogData } from "@/lib/repositories";
import { PublicShell } from "@/components/ui/PublicShell";
import { SectionHeading } from "@/components/ui/SectionHeading";

export const dynamic = "force-dynamic";

export default async function TermsPage() {
  const { settings } = await getPublicCatalogData();

  return (
    <PublicShell settings={settings}>
      <section className="mx-auto max-w-3xl px-4 py-16 sm:px-6 lg:px-8">
        <SectionHeading eyebrow="DOKUMEN LEGAL (DRAFT)" title="Syarat & Ketentuan" />
        <div className="mt-8 space-y-5 border border-[#DFD4C5] bg-white p-6 text-sm leading-relaxed text-[#32251F] sm:p-8">
          <p>{settings.termsIntro}</p>
          <h2 className="pt-2 font-editorial text-2xl font-medium">Kebijakan Pembayaran</h2>
          <p className="text-[#655C54]">{settings.paymentPolicy}</p>
          <h2 className="pt-2 font-editorial text-2xl font-medium">Perubahan & Pembatalan</h2>
          <p className="text-[#655C54]">{settings.cancellationPolicy}</p>
          <h2 className="pt-2 font-editorial text-2xl font-medium">Estimasi & Biaya Pengiriman</h2>
          <p className="text-[#655C54]">{settings.deliveryFeeNote}</p>
        </div>
      </section>
    </PublicShell>
  );
}
