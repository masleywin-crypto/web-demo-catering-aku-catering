import { Check, AlertCircle } from "lucide-react";
import { getPublicCatalogData } from "@/lib/repositories";
import { PRICE_UNIT_LABELS, SERVICE_TYPE_LABELS } from "@/lib/constants";
import { formatCurrencyIDR } from "@/lib/utils";
import { PublicShell } from "@/components/ui/PublicShell";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { SafeImage } from "@/components/ui/SafeImage";
import { AddToInquiryButton } from "@/components/ui/AddToInquiryButton";

export const dynamic = "force-dynamic";

export default async function PackagesPage() {
  const { settings, packages, menuItems } = await getPublicCatalogData();
  const menuNameMap = menuItems.reduce<Record<string, string>>((acc, m) => {
    acc[m.id] = m.name;
    return acc;
  }, {});

  return (
    <PublicShell settings={settings}>
      <section className="border-b border-[#DFD4C5] bg-[#EFE7DC]/60">
        <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8 lg:py-16">
          <SectionHeading
            eyebrow="PAKET & PERBANDINGAN"
            title="Pilihan Paket Catering Transparan"
            description="Perbandingan paket berdasarkan konfigurasi aktual: harga, basis harga, minimum tamu, komposisi menu, serta layanan yang termasuk."
          />
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="grid gap-8 lg:grid-cols-2">
          {packages.map((pkg) => (
            <article key={pkg.id} className="editorial-card flex flex-col overflow-hidden">
              <div className="aspect-[16/10] overflow-hidden bg-[#EFE7DC]">
                <SafeImage
                  src={pkg.imagePath}
                  alt={pkg.imageAlt}
                  className="h-full w-full object-cover"
                />
              </div>
              <div className="flex flex-1 flex-col p-6 sm:p-8">
                <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#9F7F52]">
                  {SERVICE_TYPE_LABELS[pkg.serviceType]}
                </p>
                <h2 className="mt-1.5 font-editorial text-3xl font-medium text-[#32251F]">
                  {pkg.name}
                </h2>
                <p className="mt-2.5 text-sm leading-relaxed text-[#655C54]">
                  {pkg.description}
                </p>

                <div className="mt-5 flex flex-wrap items-end justify-between gap-4 border-y border-[#EFE7DC] py-4">
                  <div>
                    <p className="font-editorial text-3xl font-semibold text-[#32251F]">
                      {pkg.price !== null ? formatCurrencyIDR(pkg.price) : "Hubungi Kami"}
                    </p>
                    <p className="text-xs text-[#655C54]">
                      {pkg.price !== null ? PRICE_UNIT_LABELS[pkg.priceUnit] : "Harga dikonfirmasi admin"}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#655C54]">
                      Minimum Tamu
                    </p>
                    <p className="font-editorial text-2xl font-medium text-[#32251F]">
                      {pkg.minGuests} pax
                    </p>
                  </div>
                </div>

                {pkg.items && pkg.items.length > 0 && (
                  <div className="mt-5">
                    <h3 className="text-xs font-semibold uppercase tracking-[0.16em] text-[#9F7F52]">
                      Komposisi Menu
                    </h3>
                    <ul className="mt-2.5 space-y-1.5 text-sm text-[#32251F]">
                      {pkg.items.map((pi) => (
                        <li key={pi.id} className="flex items-center justify-between gap-2">
                          <span>
                            • {pi.labelOverride || menuNameMap[pi.menuItemId] || "Item Menu"}
                          </span>
                          {pi.isOptional && (
                            <span className="border border-[#DFD4C5] bg-[#F6F1E9] px-2 py-0.5 text-[10px] uppercase tracking-wider text-[#655C54]">
                              Opsional
                            </span>
                          )}
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                <div className="mt-5">
                  <h3 className="text-xs font-semibold uppercase tracking-[0.16em] text-[#9F7F52]">
                    Layanan Termasuk
                  </h3>
                  <ul className="mt-2.5 space-y-2 text-sm text-[#32251F]">
                    {pkg.includedServices.map((inc) => (
                      <li key={inc} className="flex items-start gap-2">
                        <Check className="mt-0.5 h-4 w-4 shrink-0 text-[#85846D]" />
                        <span>{inc}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                {pkg.limitations && (
                  <div className="mt-5 flex items-start gap-2 border border-[#DFD4C5] bg-[#F6F1E9] p-3 text-xs text-[#655C54]">
                    <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-[#9F7F52]" />
                    <span>{pkg.limitations}</span>
                  </div>
                )}

                <div className="mt-6 pt-2">
                  <AddToInquiryButton
                    refType="package"
                    refId={pkg.id}
                    name={pkg.name}
                    slug={pkg.slug}
                    imagePath={pkg.imagePath}
                    unitPrice={pkg.price}
                    priceUnit={pkg.priceUnit}
                    minQty={pkg.priceUnit === "per_package" ? 1 : pkg.minGuests}
                    label="Tambahkan Paket ke Inquiry"
                    className="w-full"
                  />
                </div>
              </div>
            </article>
          ))}
        </div>

        <div className="mt-16">
          <SectionHeading
            eyebrow="TABEL PERBANDINGAN"
            title="Ringkasan Perbandingan Cepat"
          />
          <div className="mt-6 overflow-x-auto border border-[#DFD4C5] bg-white">
            <table className="w-full min-w-[640px] border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-[#DFD4C5] bg-[#EFE7DC]">
                  <th className="px-5 py-4 text-xs font-semibold uppercase tracking-[0.14em] text-[#32251F]">
                    Paket
                  </th>
                  <th className="px-5 py-4 text-xs font-semibold uppercase tracking-[0.14em] text-[#32251F]">
                    Jenis Acara
                  </th>
                  <th className="px-5 py-4 text-xs font-semibold uppercase tracking-[0.14em] text-[#32251F]">
                    Harga / Basis
                  </th>
                  <th className="px-5 py-4 text-xs font-semibold uppercase tracking-[0.14em] text-[#32251F]">
                    Min. Tamu
                  </th>
                  <th className="px-5 py-4 text-xs font-semibold uppercase tracking-[0.14em] text-[#32251F]">
                    Termasuk
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EFE7DC]">
                {packages.map((pkg) => (
                  <tr key={pkg.id} className="align-top">
                    <td className="px-5 py-4 font-editorial text-lg font-medium text-[#32251F]">
                      {pkg.name}
                    </td>
                    <td className="px-5 py-4 text-[#655C54]">
                      {SERVICE_TYPE_LABELS[pkg.serviceType]}
                    </td>
                    <td className="px-5 py-4">
                      <span className="font-semibold text-[#32251F]">
                        {pkg.price !== null ? formatCurrencyIDR(pkg.price) : "Hubungi Kami"}
                      </span>
                      {pkg.price !== null && (
                        <span className="block text-xs text-[#655C54]">
                          {PRICE_UNIT_LABELS[pkg.priceUnit]}
                        </span>
                      )}
                    </td>
                    <td className="px-5 py-4 text-[#32251F]">{pkg.minGuests} pax</td>
                    <td className="px-5 py-4 text-xs leading-relaxed text-[#655C54]">
                      {pkg.includedServices.length} layanan termasuk
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>
    </PublicShell>
  );
}
