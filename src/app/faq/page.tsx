import Link from "next/link";
import { getPublicCatalogData } from "@/lib/repositories";
import { PublicShell } from "@/components/ui/PublicShell";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { FaqAccordion } from "@/components/ui/FaqAccordion";

export const dynamic = "force-dynamic";

export default async function FaqPage() {
  const { settings, faqs } = await getPublicCatalogData();
  const categories = Array.from(new Set(faqs.map((f) => f.category)));

  return (
    <PublicShell settings={settings}>
      <section className="border-b border-[#DFD4C5] bg-[#EFE7DC]/60">
        <div className="mx-auto max-w-4xl px-4 py-14 sm:px-6 lg:px-8 lg:py-16">
          <SectionHeading
            eyebrow="TANYA JAWAB"
            title="Pertanyaan yang Sering Diajukan"
            description="Informasi seputar alur pemesanan, estimasi harga, kustomisasi menu, dan pengelolaan demo."
          />
        </div>
      </section>

      <section className="mx-auto max-w-4xl space-y-12 px-4 py-14 sm:px-6 lg:px-8">
        {categories.map((cat) => (
          <div key={cat}>
            <h2 className="mb-4 text-xs font-semibold uppercase tracking-[0.2em] text-[#9F7F52]">
              {cat}
            </h2>
            <FaqAccordion items={faqs.filter((f) => f.category === cat)} />
          </div>
        ))}

        <div className="border border-[#DFD4C5] bg-[#EFE7DC] p-8 text-center">
          <h3 className="font-editorial text-2xl text-[#32251F]">
            Masih memiliki pertanyaan lain?
          </h3>
          <p className="mt-2 text-sm text-[#655C54]">
            Tim kami siap membantu melalui halaman kontak atau Inquiry Builder.
          </p>
          <div className="mt-5 flex flex-wrap justify-center gap-3">
            <Link href="/contact" className="btn-primary">
              Hubungi Kami
            </Link>
            <Link href="/inquiry" className="btn-secondary">
              Buka Inquiry Builder
            </Link>
          </div>
        </div>
      </section>
    </PublicShell>
  );
}
