import { apiError, apiSuccess } from "@/lib/api-response";
import {
  buildWhatsAppInquiryUrl,
  calculateInquiryEstimate,
  isPastEventDate,
  normalizeIndonesianPhone,
} from "@/lib/pricing";
import { PRICE_UNIT_LABELS } from "@/lib/constants";
import { checkRateLimit, getClientIp } from "@/lib/rate-limit";
import { createInquiryRecord, getAllStoreData } from "@/lib/repositories";
import { generateId } from "@/lib/utils";
import { createInquirySchema } from "@/lib/validation";
import type { Inquiry } from "@/lib/types";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  try {
    const ip = getClientIp(request);
    const limitCheck = checkRateLimit({
      key: `inquiry:${ip}`,
      limit: 12,
      windowMs: 60_000,
    });
    if (!limitCheck.allowed) {
      return apiError(
        `Terlalu banyak permintaan. Mohon coba kembali dalam ${limitCheck.retryAfterSec} detik.`,
        "RATE_LIMITED",
        429
      );
    }

    const rawBody = await request.json().catch(() => null);
    if (!rawBody || typeof rawBody !== "object") {
      return apiError("Payload permintaan tidak valid", "INVALID_JSON", 400);
    }

    const parsed = createInquirySchema.safeParse(rawBody);
    if (!parsed.success) {
      const firstErr = parsed.error.issues[0]?.message || "Data inquiry belum lengkap.";
      return apiError(firstErr, "VALIDATION_ERROR", 400);
    }

    const input = parsed.data;

    // Anti-spam honeypot
    if (input.website && input.website.length > 0) {
      return apiError("Permintaan tidak dapat diproses.", "SPAM_DETECTED", 400);
    }

    // Event date cannot be in the past
    if (isPastEventDate(input.eventDate)) {
      return apiError(
        "Tanggal acara tidak boleh di masa lalu. Silakan pilih tanggal hari ini atau mendatang.",
        "PAST_EVENT_DATE",
        400
      );
    }

    const store = await getAllStoreData();
    const { display: displayPhone } = normalizeIndonesianPhone(input.phone);
    const inquiryId = generateId("INQ");
    const now = new Date().toISOString();

    let items: Inquiry["items"] = [];
    let subtotalEstimate: number | null = null;
    let serviceChargeEstimate: number | null = null;
    let taxEstimate: number | null = null;
    let estimateTotal: number | null = null;
    let hasUnpricedItems = false;

    if (input.items.length > 0) {
      const calc = calculateInquiryEstimate({
        selections: input.items,
        menuItems: store.menuItems,
        packages: store.packages,
        settings: store.settings,
      });

      if (calc.errors.length > 0) {
        return apiError(calc.errors[0], "ITEM_VALIDATION_ERROR", 400);
      }

      items = calc.items.map((line) => ({
        ...line,
        id: generateId("INQI"),
        inquiryId,
      }));
      subtotalEstimate = calc.subtotalEstimate;
      serviceChargeEstimate = calc.serviceChargeEstimate;
      taxEstimate = calc.taxEstimate;
      estimateTotal = calc.estimateTotal;
      hasUnpricedItems = calc.hasUnpricedItems;
    }

    const inquiry: Inquiry = {
      id: inquiryId,
      customerName: input.customerName,
      phone: displayPhone,
      email: input.email || "",
      eventType: input.eventType,
      eventDate: input.eventDate,
      location: input.location,
      guestCount: input.guestCount,
      notes: input.notes || "",
      status: "NEW",
      internalNotes: "",
      subtotalEstimate,
      serviceChargeEstimate,
      taxEstimate,
      estimateTotal,
      hasUnpricedItems,
      deliveryFeeStatus: "to_be_confirmed",
      sourcePage: input.sourcePage || "/inquiry",
      createdAt: now,
      updatedAt: now,
      items,
    };

    const saved = await createInquiryRecord(inquiry);

    const whatsappUrl = buildWhatsAppInquiryUrl({
      whatsappNumber: store.settings.whatsappNumber,
      brandName: store.settings.brandName,
      inquiryId: saved.id,
      customerName: saved.customerName,
      eventType: saved.eventType,
      eventDate: saved.eventDate,
      location: saved.location,
      guestCount: saved.guestCount,
      notes: saved.notes,
      items: saved.items.map((it) => ({
        name: it.refNameSnapshot,
        qty: it.qty,
        unitLabel: PRICE_UNIT_LABELS[it.priceUnitSnapshot].replace("per ", ""),
        lineTotal: it.lineTotal,
      })),
      estimateTotal: saved.estimateTotal,
      hasUnpricedItems: saved.hasUnpricedItems,
    });

    return apiSuccess(
      {
        inquiry: saved,
        whatsappUrl,
      },
      "Inquiry berhasil dikirim dan tersimpan dengan status menunggu konfirmasi admin.",
      201
    );
  } catch (err) {
    console.error("[API POST /api/inquiries]", err);
    return apiError(
      "Terjadi kendala saat menyimpan inquiry. Silakan coba kembali atau hubungi via WhatsApp.",
      "INQUIRY_SAVE_FAILED",
      500
    );
  }
}
