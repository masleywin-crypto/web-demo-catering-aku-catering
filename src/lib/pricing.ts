import type {
  BusinessSettings,
  CateringPackage,
  InquiryItem,
  MenuItem,
  ServiceTypeSlug,
} from "./types.ts";
import { PRICE_UNIT_LABELS, SERVICE_TYPE_LABELS } from "./constants.ts";

export interface SelectedLineInput {
  refType: "menu" | "package";
  refId: string;
  qty: number;
}

export interface RecalculatedEstimate {
  items: Omit<InquiryItem, "id" | "inquiryId">[];
  subtotalEstimate: number | null;
  serviceChargeEstimate: number | null;
  taxEstimate: number | null;
  estimateTotal: number | null;
  hasUnpricedItems: boolean;
  errors: string[];
}

export function normalizeIndonesianPhone(input: string): {
  display: string;
  whatsapp: string;
} {
  const cleaned = input.replace(/[^\d+]/g, "").trim();
  let digits = cleaned.replace(/\+/g, "");
  if (digits.startsWith("0")) {
    digits = `62${digits.slice(1)}`;
  } else if (digits.startsWith("8")) {
    digits = `62${digits}`;
  }
  return {
    display: input.trim(),
    whatsapp: digits,
  };
}

export function isPastEventDate(eventDateIso: string, referenceDate?: Date): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(eventDateIso)) return true;
  const now = referenceDate ?? new Date();
  const todayStr = [
    now.getFullYear(),
    String(now.getMonth() + 1).padStart(2, "0"),
    String(now.getDate()).padStart(2, "0"),
  ].join("-");
  return eventDateIso < todayStr;
}

export function calculateInquiryEstimate(params: {
  selections: SelectedLineInput[];
  menuItems: MenuItem[];
  packages: CateringPackage[];
  settings: Pick<BusinessSettings, "serviceChargePercent" | "taxPercent">;
}): RecalculatedEstimate {
  const { selections, menuItems, packages, settings } = params;
  const errors: string[] = [];
  const computedItems: Omit<InquiryItem, "id" | "inquiryId">[] = [];
  let hasUnpricedItems = false;
  let numericSubtotal = 0;

  for (const sel of selections) {
    if (!Number.isInteger(sel.qty) || sel.qty <= 0) {
      errors.push(`Jumlah item tidak valid untuk ID ${sel.refId}.`);
      continue;
    }

    if (sel.refType === "menu") {
      const menu = menuItems.find((m) => m.id === sel.refId && m.isActive);
      if (!menu) {
        errors.push(`Menu dengan ID ${sel.refId} tidak ditemukan atau tidak aktif.`);
        continue;
      }
      if (menu.availability === "unavailable") {
        errors.push(`Menu "${menu.name}" sedang tidak tersedia.`);
        continue;
      }
      if (sel.qty < menu.minimumQty) {
        errors.push(
          `Minimum order untuk "${menu.name}" adalah ${menu.minimumQty} ${PRICE_UNIT_LABELS[menu.priceUnit].replace("per ", "")}.`
        );
        continue;
      }
      const lineTotal = menu.price !== null ? menu.price * sel.qty : null;
      if (lineTotal === null) {
        hasUnpricedItems = true;
      } else {
        numericSubtotal += lineTotal;
      }
      computedItems.push({
        refType: "menu",
        refId: menu.id,
        refNameSnapshot: menu.name,
        qty: sel.qty,
        unitPriceSnapshot: menu.price,
        priceUnitSnapshot: menu.priceUnit,
        lineTotal,
      });
    } else {
      const pkg = packages.find((p) => p.id === sel.refId && p.isActive);
      if (!pkg) {
        errors.push(`Paket dengan ID ${sel.refId} tidak ditemukan atau tidak aktif.`);
        continue;
      }
      const effectiveMin = pkg.priceUnit === "per_package" ? 1 : pkg.minGuests;
      if (sel.qty < effectiveMin) {
        errors.push(
          pkg.priceUnit === "per_package"
            ? `Minimum pemesanan untuk paket "${pkg.name}" adalah 1 paket.`
            : `Minimum tamu untuk paket "${pkg.name}" adalah ${pkg.minGuests} pax.`
        );
        continue;
      }
      const lineTotal = pkg.price !== null ? pkg.price * sel.qty : null;
      if (lineTotal === null) {
        hasUnpricedItems = true;
      } else {
        numericSubtotal += lineTotal;
      }
      computedItems.push({
        refType: "package",
        refId: pkg.id,
        refNameSnapshot: pkg.name,
        qty: sel.qty,
        unitPriceSnapshot: pkg.price,
        priceUnitSnapshot: pkg.priceUnit,
        lineTotal,
      });
    }
  }

  if (computedItems.length === 0 || hasUnpricedItems) {
    return {
      items: computedItems,
      subtotalEstimate: null,
      serviceChargeEstimate: null,
      taxEstimate: null,
      estimateTotal: null,
      hasUnpricedItems,
      errors,
    };
  }

  const serviceChargeRate = settings.serviceChargePercent > 0 ? settings.serviceChargePercent / 100 : 0;
  const taxRate = settings.taxPercent > 0 ? settings.taxPercent / 100 : 0;
  const serviceChargeEstimate = Math.round(numericSubtotal * serviceChargeRate);
  const taxBase = numericSubtotal + serviceChargeEstimate;
  const taxEstimate = Math.round(taxBase * taxRate);
  const estimateTotal = numericSubtotal + serviceChargeEstimate + taxEstimate;

  return {
    items: computedItems,
    subtotalEstimate: numericSubtotal,
    serviceChargeEstimate,
    taxEstimate,
    estimateTotal,
    hasUnpricedItems: false,
    errors,
  };
}

export function buildWhatsAppInquiryUrl(params: {
  whatsappNumber: string;
  brandName: string;
  inquiryId?: string;
  customerName?: string;
  eventType?: ServiceTypeSlug;
  eventDate?: string;
  location?: string;
  guestCount?: number;
  notes?: string;
  items: {
    name: string;
    qty: number;
    unitLabel: string;
    lineTotal: number | null;
  }[];
  estimateTotal?: number | null;
  hasUnpricedItems?: boolean;
}): string {
  const { whatsapp: targetPhone } = normalizeIndonesianPhone(params.whatsappNumber);
  const formatIDR = (n: number) =>
    new Intl.NumberFormat("id-ID", {
      style: "currency",
      currency: "IDR",
      maximumFractionDigits: 0,
    }).format(n);

  const lines: string[] = [
    `Halo ${params.brandName}, saya ingin berkonsultasi mengenai kebutuhan catering.`,
  ];

  if (params.inquiryId) {
    lines.push(`ID Inquiry: ${params.inquiryId}`);
  }
  lines.push("");
  if (params.customerName) lines.push(`Nama: ${params.customerName}`);
  if (params.eventType) lines.push(`Jenis Acara: ${SERVICE_TYPE_LABELS[params.eventType]}`);
  if (params.eventDate) lines.push(`Tanggal Acara: ${params.eventDate}`);
  if (params.location) lines.push(`Lokasi: ${params.location}`);
  if (params.guestCount && params.guestCount > 0) {
    lines.push(`Estimasi Tamu: ${params.guestCount} pax`);
  }

  if (params.items.length > 0) {
    lines.push("");
    lines.push("Pilihan Menu / Paket:");
    for (const item of params.items) {
      const subtotalText =
        item.lineTotal !== null ? formatIDR(item.lineTotal) : "Perlu dikonfirmasi admin";
      lines.push(`- ${item.name} (${item.qty} ${item.unitLabel}) — ${subtotalText}`);
    }
    lines.push("");
    if (params.hasUnpricedItems || params.estimateTotal === null || params.estimateTotal === undefined) {
      lines.push("Estimasi Awal: Perlu dikonfirmasi oleh admin (terdapat item dengan harga khusus).");
    } else {
      lines.push(`Estimasi Awal (belum termasuk ongkir): ${formatIDR(params.estimateTotal)}`);
    }
  }

  if (params.notes) {
    lines.push("");
    lines.push(`Catatan Tambahan: ${params.notes}`);
  }

  lines.push("");
  lines.push("Mohon informasi ketersediaan tanggal dan penawaran resmi. Terima kasih.");

  return `https://wa.me/${targetPhone}?text=${encodeURIComponent(lines.join("\n"))}`;
}
