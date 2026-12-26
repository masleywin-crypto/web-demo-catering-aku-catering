import { apiError, apiSuccess } from "@/lib/api-response";
import { getAdminSessionFromRequest } from "@/lib/auth";
import { saveSettings } from "@/lib/repositories";
import { businessSettingsSchema } from "@/lib/validation";

export const dynamic = "force-dynamic";

export async function PUT(request: Request) {
  const user = await getAdminSessionFromRequest(request);
  if (!user) {
    return apiError("Akses administrator diperlukan.", "UNAUTHORIZED", 401);
  }

  try {
    const raw = await request.json().catch(() => null);
    const parsed = businessSettingsSchema.safeParse(raw);
    if (!parsed.success) {
      const msg = parsed.error.issues[0]?.message || "Data pengaturan tidak valid.";
      return apiError(msg, "VALIDATION_ERROR", 400);
    }

    const updated = await saveSettings(parsed.data);
    return apiSuccess(updated, "Pengaturan bisnis berhasil disimpan dan langsung aktif.");
  } catch (err) {
    console.error("[API PUT /api/admin/settings]", err);
    return apiError("Gagal menyimpan pengaturan bisnis.", "SETTINGS_SAVE_ERROR", 500);
  }
}
