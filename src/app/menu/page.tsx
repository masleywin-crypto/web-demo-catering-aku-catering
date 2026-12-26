import { getPublicCatalogData } from "@/lib/repositories";
import { PublicShell } from "@/components/ui/PublicShell";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { MenuCatalogClient } from "@/components/menu/MenuCatalogClient";

export const dynamic = "force-dynamic";

export default async function MenuPage() {
  const { settings, categories, menuItems } = await getPublicCatalogData();

  return (
    <PublicShell settings={settings}>
      <section className="border-b border-[#DFD4C5] bg-[#EFE7DC]/60">
        <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8 lg:py-16">
          <SectionHeading
            eyebrow="KATALOG MENU"
            title="Pilihan Hidangan Nusantara & Fusion"
            description="Cari menu sesuai kebutuhan acara Anda, periksa minimum order dan ketersediaan, lalu tambahkan ke Inquiry Builder untuk mendapatkan estimasi awal."
          />
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8 lg:py-16">
        <MenuCatalogClient categories={categories} menuItems={menuItems} />
      </section>
    </PublicShell>
  );
}
