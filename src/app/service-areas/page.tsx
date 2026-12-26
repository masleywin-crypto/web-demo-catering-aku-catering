import Link from "next/link";
import { MapPin, Truck } from "lucide-react";
import { getPublicCatalogData } from "@/lib/repositories";
import { formatCurrencyIDR } from "@/lib/utils";
import { PublicShell } from "@/components/ui/PublicShell";
import { SectionHeading } from "@/components/ui/SectionHeading";

export const dynamic = "force-dynamic";

export default async function ServiceAreasPage() {
  const { settings, serviceAreas } = await getPublicCatalogData();

  return (
    <PublicShell settings={settings}>
      <section className="border-b border-[#DFD4C5] bg-[#EFE7DC]/60">
        <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8 lg:py-16">
          <SectionHeading
            eyebrow="CAKUPAN PENGIRIMAN"
            title="Area Layanan & Informasi Biaya Kirim"
            description="Wilayah tanpa tarif tetap ditampilkan sebagai 'Dikonfirmasi oleh admin' agar tidak menimbulkan estimasi yang menyesatkan."
          />
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="mb-8 flex items-start gap-3 border border-[#C4A477] bg-[#EFE7DC] p-4 text-sm text-[#32251F]">
          <Truck className="mt-0.5 h-5 w-5 shrink-0 text-[#9F7F52]" />
          <span>{settings.deliveryFeeNote}</span>
        </div>

        <div className="grid gap-6 md:grid-cols-2">
          {serviceAreas.map((area) => (
            <article key={area.id} className="editorial-card p-6">
              <div className="flex items-start gap-3">
                <MapPin className="mt-1 h-5 w-5 shrink-0 text-[#9F7F52]" />
                <div className="flex-1">
                  <h2 className="font-editorial text-2xl font-medium text-[#32251F]">
                    {area.region}
                  </h2>
                  <div className="mt-4 grid grid-cols-2 gap-4 border-y border-[#EFE7DC] py-3 text-sm">
                    <div>
                      <p className="text-[11px] uppercase tracking-[0.14em] text-[#655C54]">
                        Biaya Kirim
                      </p>
                      <p className="mt-0.5 font-semibold text-[#32251F]">
                        {area.deliveryFee !== null
                          ? formatCurrencyIDR(area.deliveryFee)
                          : "Dikonfirmasi oleh admin"}
                      </p>
                    </div>
                    <div>
                      <p className="text-[11px] uppercase tracking-[0.14em] text-[#655C54]">
                        Minimum Order
                      </p>
                      <p className="mt-0.5 font-semibold text-[#32251F]">
                        {area.minOrder !== null
                          ? formatCurrencyIDR(area.minOrder)
                          : "Dikonfirmasi oleh admin"}
                      </p>
                    </div>
                  </div>
                  <p className="mt-3 text-sm leading-relaxed text-[#655C54]">
                    {area.conditions}
                  </p>
                </div>
              </div>
            </article>
          ))}
        </div>

        <div className="mt-10 text-center">
          <Link href="/inquiry" className="btn-primary">
            Ajukan Inquiry Lokasi Acara Anda
          </Link>
        </div>
      </section>
    </PublicShell>
  );
}
