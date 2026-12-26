"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowRight,
  Calculator,
  Check,
  MessageCircle,
  Minus,
  Plus,
  RotateCcw,
  ShoppingBag,
  Sparkles,
  Trash2,
} from "lucide-react";
import { PRICE_UNIT_LABELS, SERVICE_TYPE_LABELS } from "@/lib/constants";
import { buildWhatsAppInquiryUrl } from "@/lib/pricing";
import type {
  BusinessSettings,
  Category,
  CateringPackage,
  MenuItem,
  ServiceTypeSlug,
} from "@/lib/types";
import { buildCategoryLookup, formatCurrencyIDR } from "@/lib/utils";
import { useInquiryCart } from "@/components/providers/InquiryProvider";
import { SafeImage } from "@/components/ui/SafeImage";

interface CateringCalculatorClientProps {
  settings: BusinessSettings;
  categories: Category[];
  menuItems: MenuItem[];
  packages: CateringPackage[];
}

interface CalcSelection {
  refType: "menu" | "package";
  refId: string;
  name: string;
  slug: string;
  imagePath: string;
  unitPrice: number | null;
  priceUnit: MenuItem["priceUnit"];
  minQty: number;
  qty: number;
}

export function CateringCalculatorClient({
  settings,
  categories,
  menuItems,
  packages,
}: CateringCalculatorClientProps) {
  const router = useRouter();
  const { addItem, showToast } = useInquiryCart();

  const [eventType, setEventType] = useState<ServiceTypeSlug>("corporate");
  const [guestCount, setGuestCount] = useState<number>(50);
  const [budgetPerPax, setBudgetPerPax] = useState<number>(40000);
  const [sourceTab, setSourceTab] = useState<"menu" | "package">("menu");
  const [selectedCategory, setSelectedCategory] = useState<string>("all");
  const [selections, setSelections] = useState<CalcSelection[]>([]);

  const categoryLookup = useMemo(() => buildCategoryLookup(categories), [categories]);
  const totalBudget = Math.max(0, guestCount) * Math.max(0, budgetPerPax);

  const filteredMenus = useMemo(() => {
    return menuItems.filter((item) => {
      if (item.availability === "unavailable") return false;
      if (selectedCategory !== "all" && item.categoryId !== selectedCategory) return false;
      return true;
    });
  }, [menuItems, selectedCategory]);

  const filteredPackages = packages;

  const toggleMenu = (item: MenuItem) => {
    setSelections((prev) => {
      const exists = prev.find((p) => p.refType === "menu" && p.refId === item.id);
      if (exists) {
        return prev.filter((p) => !(p.refType === "menu" && p.refId === item.id));
      }
      const defaultQty =
        item.priceUnit === "per_package"
          ? 1
          : Math.max(item.minimumQty, guestCount);
      return [
        ...prev,
        {
          refType: "menu",
          refId: item.id,
          name: item.name,
          slug: item.slug,
          imagePath: item.imagePath,
          unitPrice: item.price,
          priceUnit: item.priceUnit,
          minQty: item.minimumQty,
          qty: defaultQty,
        },
      ];
    });
  };

  const togglePackage = (pkg: CateringPackage) => {
    setSelections((prev) => {
      const exists = prev.find((p) => p.refType === "package" && p.refId === pkg.id);
      if (exists) {
        return prev.filter((p) => !(p.refType === "package" && p.refId === pkg.id));
      }
      const minQty = pkg.priceUnit === "per_package" ? 1 : pkg.minGuests;
      const defaultQty = pkg.priceUnit === "per_package" ? 1 : Math.max(minQty, guestCount);
      return [
        ...prev,
        {
          refType: "package",
          refId: pkg.id,
          name: pkg.name,
          slug: pkg.slug,
          imagePath: pkg.imagePath,
          unitPrice: pkg.price,
          priceUnit: pkg.priceUnit,
          minQty,
          qty: defaultQty,
        },
      ];
    });
  };

  const syncAllQuantitiesToGuests = (nextGuests: number) => {
    const safeGuests = Math.max(1, nextGuests);
    setGuestCount(safeGuests);
    setSelections((prev) =>
      prev.map((sel) => {
        if (sel.priceUnit === "per_package") return sel;
        return { ...sel, qty: Math.max(sel.minQty, safeGuests) };
      })
    );
  };

  const updateSelectionQty = (refType: "menu" | "package", refId: string, nextQty: number) => {
    setSelections((prev) =>
      prev.map((sel) => {
        if (sel.refType === refType && sel.refId === refId) {
          return { ...sel, qty: Math.max(1, Math.floor(nextQty)) };
        }
        return sel;
      })
    );
  };

  const removeSelection = (refType: "menu" | "package", refId: string) => {
    setSelections((prev) =>
      prev.filter((sel) => !(sel.refType === refType && sel.refId === refId))
    );
  };

  const estimate = useMemo(() => {
    if (selections.length === 0) {
      return { hasUnpriced: false, subtotal: 0, total: 0, perPax: 0, serviceCharge: 0, tax: 0 };
    }
    const hasUnpriced = selections.some((s) => s.unitPrice === null);
    if (hasUnpriced) {
      return { hasUnpriced: true, subtotal: null, total: null, perPax: null, serviceCharge: null, tax: null };
    }
    const subtotal = selections.reduce((sum, s) => sum + (s.unitPrice ?? 0) * s.qty, 0);
    const serviceCharge =
      settings.serviceChargePercent > 0
        ? Math.round((subtotal * settings.serviceChargePercent) / 100)
        : 0;
    const tax =
      settings.taxPercent > 0
        ? Math.round(((subtotal + serviceCharge) * settings.taxPercent) / 100)
        : 0;
    const total = subtotal + serviceCharge + tax;
    const perPax = guestCount > 0 ? Math.round(total / guestCount) : 0;
    return { hasUnpriced: false, subtotal, total, perPax, serviceCharge, tax };
  }, [selections, guestCount, settings.serviceChargePercent, settings.taxPercent]);

  const budgetRatio =
    !estimate.hasUnpriced && estimate.total !== null && totalBudget > 0
      ? Math.min(130, Math.round((estimate.total / totalBudget) * 100))
      : 0;
  const isOverBudget =
    !estimate.hasUnpriced && estimate.total !== null && totalBudget > 0 && estimate.total > totalBudget;

  const whatsappUrl = useMemo(() => {
    return buildWhatsAppInquiryUrl({
      whatsappNumber: settings.whatsappNumber,
      brandName: settings.brandName,
      eventType,
      guestCount,
      notes: `Simulasi dari Kalkulator Catering (Target budget: ${formatCurrencyIDR(budgetPerPax)}/pax = ${formatCurrencyIDR(totalBudget)})`,
      items: selections.map((s) => ({
        name: s.name,
        qty: s.qty,
        unitLabel: PRICE_UNIT_LABELS[s.priceUnit].replace("per ", ""),
        lineTotal: s.unitPrice !== null ? s.unitPrice * s.qty : null,
      })),
      estimateTotal: selections.length === 0 ? null : estimate.total,
      hasUnpricedItems: estimate.hasUnpriced,
    });
  }, [
    settings.whatsappNumber,
    settings.brandName,
    eventType,
    guestCount,
    budgetPerPax,
    totalBudget,
    selections,
    estimate.total,
    estimate.hasUnpriced,
  ]);

  const hasMinOrderIssue = useMemo(
    () => selections.some((s) => s.qty < s.minQty),
    [selections]
  );

  const pushToInquiryBuilder = () => {
    if (selections.length === 0 || hasMinOrderIssue) return;
    for (const sel of selections) {
      addItem(
        {
          refType: sel.refType,
          refId: sel.refId,
          name: sel.name,
          slug: sel.slug,
          imagePath: sel.imagePath,
          unitPrice: sel.unitPrice,
          priceUnit: sel.priceUnit,
          minQty: sel.minQty,
        },
        sel.qty,
        { replaceQty: true }
      );
    }
    showToast(`${selections.length} pilihan dari Kalkulator disalin ke Inquiry Builder.`);
    router.push("/inquiry");
  };

  return (
    <div className="grid gap-10 lg:grid-cols-12">
      <div className="space-y-8 lg:col-span-8">
        <section className="border border-[#DFD4C5] bg-white p-6">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#EFE7DC] pb-4">
            <div className="flex items-center gap-2.5">
              <Calculator className="h-5 w-5 text-[#9F7F52]" />
              <h2 className="font-editorial text-2xl font-medium text-[#32251F]">
                1. Rencanakan Catering Anda
              </h2>
            </div>
            <button
              type="button"
              onClick={() => {
                setEventType("corporate");
                setGuestCount(50);
                setBudgetPerPax(40000);
                setSelectedCategory("all");
                setSelections([]);
              }}
              className="inline-flex items-center gap-1.5 text-xs font-medium text-[#655C54] hover:text-[#32251F]"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Reset Simulasi
            </button>
          </div>

          <div className="mt-5 grid gap-5 sm:grid-cols-3">
            <div>
              <label htmlFor="calc-event-type" className="mb-1.5 block text-xs font-semibold uppercase tracking-[0.12em] text-[#32251F]">
                Jenis Acara
              </label>
              <select
                id="calc-event-type"
                value={eventType}
                onChange={(e) => setEventType(e.target.value as ServiceTypeSlug)}
                className="input-editorial"
              >
                {(Object.keys(SERVICE_TYPE_LABELS) as ServiceTypeSlug[]).map((slug) => (
                  <option key={slug} value={slug}>
                    {SERVICE_TYPE_LABELS[slug]}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="calc-guests" className="mb-1.5 block text-xs font-semibold uppercase tracking-[0.12em] text-[#32251F]">
                Jumlah Tamu (Pax)
              </label>
              <input
                id="calc-guests"
                type="number"
                min={1}
                max={10000}
                value={guestCount}
                onChange={(e) => syncAllQuantitiesToGuests(Number(e.target.value) || 1)}
                className="input-editorial"
              />
            </div>

            <div>
              <label htmlFor="calc-budget" className="mb-1.5 block text-xs font-semibold uppercase tracking-[0.12em] text-[#32251F]">
                Target Budget / Pax (Rp)
              </label>
              <input
                id="calc-budget"
                type="number"
                min={10000}
                step={5000}
                value={budgetPerPax}
                onChange={(e) => setBudgetPerPax(Math.max(0, Number(e.target.value) || 0))}
                className="input-editorial"
              />
            </div>
          </div>

          <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-[#EFE7DC] pt-4 text-xs">
            <span className="text-[#655C54]">
              Total anggaran target ({guestCount} pax × {formatCurrencyIDR(budgetPerPax)}):
            </span>
            <span className="font-editorial text-2xl font-semibold text-[#32251F]">
              {formatCurrencyIDR(totalBudget)}
            </span>
          </div>
        </section>

        <section className="border border-[#DFD4C5] bg-white p-6">
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#EFE7DC] pb-4">
            <h2 className="font-editorial text-2xl font-medium text-[#32251F]">
              2. Pilih Menu atau Paket
            </h2>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => setSourceTab("menu")}
                className={`border px-4 py-2 text-xs font-semibold uppercase tracking-[0.12em] transition-colors ${
                  sourceTab === "menu"
                    ? "border-[#32251F] bg-[#32251F] text-[#F6F1E9]"
                    : "border-[#DFD4C5] bg-[#F6F1E9] text-[#32251F]"
                }`}
              >
                Menu Satuan ({filteredMenus.length})
              </button>
              <button
                type="button"
                onClick={() => setSourceTab("package")}
                className={`border px-4 py-2 text-xs font-semibold uppercase tracking-[0.12em] transition-colors ${
                  sourceTab === "package"
                    ? "border-[#32251F] bg-[#32251F] text-[#F6F1E9]"
                    : "border-[#DFD4C5] bg-[#F6F1E9] text-[#32251F]"
                }`}
              >
                Paket Siap Pilih ({filteredPackages.length})
              </button>
            </div>
          </div>

          {sourceTab === "menu" && (
            <div className="mt-4 flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => setSelectedCategory("all")}
                className={`border px-3 py-1 text-xs ${
                  selectedCategory === "all"
                    ? "border-[#9F7F52] bg-[#EFE7DC] font-semibold text-[#32251F]"
                    : "border-[#DFD4C5] text-[#655C54]"
                }`}
              >
                Semua Kategori
              </button>
              {categories.map((cat) => (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => setSelectedCategory(cat.id)}
                  className={`border px-3 py-1 text-xs ${
                    selectedCategory === cat.id
                      ? "border-[#9F7F52] bg-[#EFE7DC] font-semibold text-[#32251F]"
                      : "border-[#DFD4C5] text-[#655C54]"
                  }`}
                >
                  {cat.name}
                </button>
              ))}
            </div>
          )}

          {sourceTab === "menu" ? (
            filteredMenus.length === 0 ? (
              <div className="mt-6 border border-dashed border-[#DFD4C5] p-10 text-center text-sm text-[#655C54]">
                Tidak ada menu di kategori ini.
              </div>
            ) : (
              <div className="mt-6 grid gap-4 sm:grid-cols-2">
                {filteredMenus.map((item) => {
                  const isSelected = selections.some(
                    (s) => s.refType === "menu" && s.refId === item.id
                  );
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => toggleMenu(item)}
                      className={`group flex items-start gap-3.5 border p-3.5 text-left transition-colors ${
                        isSelected
                          ? "border-[#32251F] bg-[#EFE7DC]/80"
                          : "border-[#DFD4C5] bg-white hover:border-[#C4A477]"
                      }`}
                    >
                      <div className="h-20 w-24 shrink-0 overflow-hidden bg-[#EFE7DC]">
                        <SafeImage
                          src={item.imagePath}
                          alt={item.imageAlt}
                          className="h-full w-full object-cover"
                        />
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-[#9F7F52]">
                          {categoryLookup[item.categoryId] || "Menu"}
                        </p>
                        <h3 className="font-editorial text-xl font-medium leading-tight text-[#32251F]">
                          {item.name}
                        </h3>
                        <p className="mt-1 text-sm font-semibold text-[#32251F]">
                          {item.price !== null ? formatCurrencyIDR(item.price) : "Hubungi Kami"}{" "}
                          <span className="text-xs font-normal text-[#655C54]">
                            {item.price !== null ? PRICE_UNIT_LABELS[item.priceUnit] : ""}
                          </span>
                        </p>
                        <p className="mt-0.5 text-[11px] text-[#655C54]">
                          Min. {item.minimumQty} {PRICE_UNIT_LABELS[item.priceUnit].replace("per ", "")}
                        </p>
                      </div>
                      <div
                        className={`flex h-7 w-7 shrink-0 items-center justify-center border ${
                          isSelected
                            ? "border-[#32251F] bg-[#32251F] text-[#F6F1E9]"
                            : "border-[#DFD4C5] text-[#655C54]"
                        }`}
                      >
                        {isSelected ? <Check className="h-4 w-4" /> : <Plus className="h-4 w-4" />}
                      </div>
                    </button>
                  );
                })}
              </div>
            )
          ) : (
            <div className="mt-6 grid gap-4 sm:grid-cols-2">
              {filteredPackages.map((pkg) => {
                const isSelected = selections.some(
                  (s) => s.refType === "package" && s.refId === pkg.id
                );
                return (
                  <button
                    key={pkg.id}
                    type="button"
                    onClick={() => togglePackage(pkg)}
                    className={`flex items-start gap-3.5 border p-4 text-left transition-colors ${
                      isSelected
                        ? "border-[#32251F] bg-[#EFE7DC]/80"
                        : "border-[#DFD4C5] bg-white hover:border-[#C4A477]"
                    }`}
                  >
                    <div className="h-20 w-24 shrink-0 overflow-hidden bg-[#EFE7DC]">
                      <SafeImage
                        src={pkg.imagePath}
                        alt={pkg.imageAlt}
                        className="h-full w-full object-cover"
                      />
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-[#9F7F52]">
                        {SERVICE_TYPE_LABELS[pkg.serviceType]}
                      </p>
                      <h3 className="font-editorial text-xl font-medium leading-tight text-[#32251F]">
                        {pkg.name}
                      </h3>
                      <p className="mt-1 text-sm font-semibold text-[#32251F]">
                        {pkg.price !== null ? formatCurrencyIDR(pkg.price) : "Hubungi Kami"}{" "}
                        <span className="text-xs font-normal text-[#655C54]">
                          {pkg.price !== null ? PRICE_UNIT_LABELS[pkg.priceUnit] : ""}
                        </span>
                      </p>
                      <p className="mt-0.5 text-[11px] text-[#655C54]">Min. {pkg.minGuests} pax</p>
                    </div>
                    <div
                      className={`flex h-7 w-7 shrink-0 items-center justify-center border ${
                        isSelected
                          ? "border-[#32251F] bg-[#32251F] text-[#F6F1E9]"
                          : "border-[#DFD4C5] text-[#655C54]"
                      }`}
                    >
                      {isSelected ? <Check className="h-4 w-4" /> : <Plus className="h-4 w-4" />}
                    </div>
                  </button>
                );
              })}
            </div>
          )}
        </section>
      </div>

      <aside className="lg:col-span-4">
        <div className="sticky top-28 border border-[#C4A477] bg-[#EFE7DC] p-6">
          <div className="flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.2em] text-[#9F7F52]">
            <Sparkles className="h-3.5 w-3.5" />
            HASIL SIMULASI
          </div>
          <h2 className="mt-1 font-editorial text-3xl font-medium text-[#32251F]">
            Pilihan Menu Anda
          </h2>

          {selections.length === 0 ? (
            <div className="my-6 border border-dashed border-[#C4A477] bg-white/70 px-4 py-8 text-center text-sm text-[#655C54]">
              Pilih satu atau beberapa menu/paket di sebelah kiri untuk melihat perhitungan estimasi biaya secara otomatis.
            </div>
          ) : (
            <ul className="my-5 max-h-72 divide-y divide-[#D8CBB8] overflow-y-auto border-y border-[#D8CBB8]">
              {selections.map((sel) => {
                const belowMin = sel.qty < sel.minQty;
                return (
                  <li key={`${sel.refType}-${sel.refId}`} className="py-3 text-sm">
                    <div className="flex items-start justify-between gap-2">
                      <span className="font-medium text-[#32251F]">{sel.name}</span>
                      <button
                        type="button"
                        onClick={() => removeSelection(sel.refType, sel.refId)}
                        aria-label={`Hapus ${sel.name}`}
                        className="text-[#847B72] hover:text-[#7A2B26]"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                    <div className="mt-2 flex items-center justify-between gap-2">
                      <div className="inline-flex items-center border border-[#D8CBB8] bg-white">
                        <button
                          type="button"
                          onClick={() =>
                            updateSelectionQty(
                              sel.refType,
                              sel.refId,
                              Math.max(1, sel.qty - (sel.priceUnit === "per_package" ? 1 : 5))
                            )
                          }
                          className="flex h-7 w-7 items-center justify-center hover:bg-[#EFE7DC]"
                        >
                          <Minus className="h-3 w-3" />
                        </button>
                        <input
                          type="number"
                          min={1}
                          value={sel.qty}
                          onChange={(e) =>
                            updateSelectionQty(sel.refType, sel.refId, Number(e.target.value) || 1)
                          }
                          className="h-7 w-12 border-x border-[#D8CBB8] text-center text-xs font-semibold"
                        />
                        <button
                          type="button"
                          onClick={() =>
                            updateSelectionQty(
                              sel.refType,
                              sel.refId,
                              sel.qty + (sel.priceUnit === "per_package" ? 1 : 5)
                            )
                          }
                          className="flex h-7 w-7 items-center justify-center hover:bg-[#EFE7DC]"
                        >
                          <Plus className="h-3 w-3" />
                        </button>
                      </div>
                      <span className="text-xs font-semibold text-[#32251F]">
                        {sel.unitPrice !== null
                          ? formatCurrencyIDR(sel.unitPrice * sel.qty)
                          : "Konfirmasi Admin"}
                      </span>
                    </div>
                    {belowMin && (
                      <p className="mt-1 text-[11px] font-medium text-[#8C2D24]">
                        Min. order {sel.minQty} {PRICE_UNIT_LABELS[sel.priceUnit].replace("per ", "")}.
                      </p>
                    )}
                  </li>
                );
              })}
            </ul>
          )}

          {!estimate.hasUnpriced && selections.length > 0 && estimate.total !== null && (
            <div className="mb-4 space-y-1.5">
              <div className="flex justify-between text-xs">
                <span className="text-[#655C54]">Perbandingan vs Target Budget</span>
                <span className={`font-semibold ${isOverBudget ? "text-[#8C2D24]" : "text-[#2E5E3A]"}`}>
                  {isOverBudget ? "Melebihi Target" : "Sesuai Budget"}
                </span>
              </div>
              <div className="h-2 w-full overflow-hidden rounded-full bg-white">
                <div
                  className={`h-full transition-all ${
                    isOverBudget ? "bg-[#A9433B]" : "bg-[#85846D]"
                  }`}
                  style={{ width: `${Math.min(100, budgetRatio)}%` }}
                />
              </div>
              <p className="text-[11px] text-[#655C54]">
                Estimasi rata-rata:{" "}
                <strong className="text-[#32251F]">
                  {estimate.perPax !== null ? `${formatCurrencyIDR(estimate.perPax)} / pax` : "-"}
                </strong>
              </p>
            </div>
          )}

          <div className="space-y-2 border-t border-[#D8CBB8] pt-4 text-sm">
            <div className="flex justify-between">
              <span className="text-[#655C54]">Estimasi Total</span>
              <span className="font-editorial text-3xl font-semibold text-[#32251F]">
                {selections.length === 0
                  ? "Rp0"
                  : estimate.hasUnpriced || estimate.total === null
                    ? "Konfirmasi"
                    : formatCurrencyIDR(estimate.total)}
              </span>
            </div>
            <p className="text-[11px] leading-relaxed text-[#655C54]">
              * Belum termasuk biaya kirim. Harga akhir & ketersediaan tanggal selalu dikonfirmasi resmi oleh admin.
            </p>
          </div>

          <div className="mt-5 space-y-2.5">
            {hasMinOrderIssue && (
              <p className="border border-[#C98E88] bg-[#F1E1DF] px-3 py-2 text-xs text-[#7A2B26]">
                Ada item yang jumlahnya masih di bawah minimum order. Mohon sesuaikan sebelum lanjut.
              </p>
            )}
            <button
              type="button"
              disabled={selections.length === 0 || hasMinOrderIssue}
              onClick={pushToInquiryBuilder}
              className="btn-primary w-full"
            >
              <ShoppingBag className="h-4 w-4" />
              Lanjut ke Inquiry Builder
              <ArrowRight className="h-4 w-4" />
            </button>
            <a
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-secondary w-full"
            >
              <MessageCircle className="h-4 w-4" />
              Kirim Estimasi ke WhatsApp
            </a>
          </div>

          <p className="mt-4 text-center text-[11px] text-[#655C54]">
            Ingin konsultasi tanpa hitung sendiri?{" "}
            <Link href="/contact" className="font-medium text-[#32251F] underline">
              Hubungi Kami
            </Link>
          </p>
        </div>
      </aside>
    </div>
  );
}
