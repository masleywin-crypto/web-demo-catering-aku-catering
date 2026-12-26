import { getPublicCatalogData } from "@/lib/repositories";
import { PublicShell } from "@/components/ui/PublicShell";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { GalleryClient } from "@/components/gallery/GalleryClient";

export const dynamic = "force-dynamic";

export default async function GalleryPage() {
  const { settings, gallery } = await getPublicCatalogData();

  return (
    <PublicShell settings={settings}>
      <section className="border-b border-[#DFD4C5] bg-[#EFE7DC]/60">
        <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8 lg:py-16">
          <SectionHeading
            eyebrow="GALERI & PORTOFOLIO"
            title="Dokumentasi Acara & Presentasi Hidangan"
            description="Ruang dokumentasi ini siap diisi dengan foto asli acara dan sajian Anda melalui Dashboard Admin agar calon pelanggan dapat melihat hasil kerja secara nyata."
          />
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8 lg:py-16">
        <GalleryClient items={gallery} />
      </section>
    </PublicShell>
  );
}
