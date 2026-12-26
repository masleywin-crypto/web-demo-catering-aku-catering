import { getPublicCatalogData } from "@/lib/repositories";
import { PublicShell } from "@/components/ui/PublicShell";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { CateringCalculatorClient } from "@/components/calculator/CateringCalculatorClient";

export const dynamic = "force-dynamic";

export default async function KalkulatorPage() {
  const { settings, categories, menuItems, packages } = await getPublicCatalogData();

  return (
    <PublicShell settings={settings}>
      <section className="border-b border-[#DFD4C5] bg-[#EFE7DC]/60">
        <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8 lg:py-16">
          <SectionHeading
            eyebrow="KALKULATOR CATERING"
            title="Hitung Estimasi Biaya & Menu Sesuai Budget"
            description="Simulasikan jumlah tamu dan target anggaran Anda, pilih kombinasi menu atau paket, lalu kirim hasilnya ke Inquiry Builder atau WhatsApp."
          />
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8 lg:py-16">
        <CateringCalculatorClient
          settings={settings}
          categories={categories}
          menuItems={menuItems}
          packages={packages}
        />
      </section>
    </PublicShell>
  );
}
