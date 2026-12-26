import { apiError, apiSuccess } from "@/lib/api-response";
import { getAdminSessionFromRequest } from "@/lib/auth";
import { getAllStoreData, updateInquiryRecord } from "@/lib/repositories";
import { updateInquirySchema } from "@/lib/validation";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const user = await getAdminSessionFromRequest(request);
  if (!user) return apiError("Akses administrator diperlukan.", "UNAUTHORIZED", 401);

  try {
    const store = await getAllStoreData();
    return apiSuccess(
      {
        inquiries: store.inquiries,
        settings: store.settings,
      },
      "Daftar inquiry berhasil dimuat."
    );
  } catch (err) {
    console.error("[API GET /api/admin/inquiries]", err);
    return apiError("Gagal memuat daftar inquiry.", "INQUIRY_LOAD_ERROR", 500);
  }
}

export async function PATCH(request: Request) {
  const user = await getAdminSessionFromRequest(request);
  if (!user) return apiError("Akses administrator diperlukan.", "UNAUTHORIZED", 401);

  try {
    const raw = (await request.json().catch(() => null)) as {
      id?: string;
      status?: unknown;
      internalNotes?: unknown;
    } | null;

    if (!raw?.id || typeof raw.id !== "string") {
      return apiError("ID inquiry wajib diisi.", "VALIDATION_ERROR", 400);
    }

    const parsed = updateInquirySchema.safeParse({
      status: raw.status,
      internalNotes: raw.internalNotes,
    });
    if (!parsed.success) {
      return apiError(parsed.error.issues[0]?.message || "Pembaruan tidak valid.", "VALIDATION_ERROR", 400);
    }

    const updated = await updateInquiryRecord(raw.id.trim(), parsed.data);
    if (!updated) {
      return apiError("Inquiry tidak ditemukan.", "NOT_FOUND", 404);
    }

    return apiSuccess(updated, "Inquiry berhasil diperbarui.");
  } catch (err) {
    console.error("[API PATCH /api/admin/inquiries]", err);
    return apiError("Gagal memperbarui inquiry.", "INQUIRY_UPDATE_ERROR", 500);
  }
}
