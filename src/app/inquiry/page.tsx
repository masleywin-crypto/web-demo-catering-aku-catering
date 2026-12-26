import { getPublicCatalogData } from "@/lib/repositories";
import { PublicShell } from "@/components/ui/PublicShell";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { InquiryBuilderClient } from "@/components/inquiry/InquiryBuilderClient";

export const dynamic = "force-dynamic";

export default async function InquiryPage() {
  const { settings } = await getPublicCatalogData();

  return (
    <PublicShell settings={settings}>
      <section className="border-b border-[#DFD4C5] bg-[#EFE7DC]/60">
        <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8 lg:py-16">
          <SectionHeading
            eyebrow="INQUIRY BUILDER"
            title="Susun Kebutuhan Catering Acara Anda"
            description="Atur jumlah porsi, periksa estimasi awal, lalu kirim permintaan penawaran melalui website atau WhatsApp."
          />
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8 lg:py-16">
        <InquiryBuilderClient settings={settings} />
      </section>
    </PublicShell>
  );
}
