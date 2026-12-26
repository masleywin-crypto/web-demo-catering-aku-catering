import { apiError, apiSuccess } from "@/lib/api-response";
import { getAdminSessionFromRequest } from "@/lib/auth";
import { deleteMenuItem, upsertMenuItem } from "@/lib/repositories";
import { menuItemSchema } from "@/lib/validation";

export const dynamic = "force-dynamic";

async function handleUpsert(request: Request) {
  const user = await getAdminSessionFromRequest(request);
  if (!user) return apiError("Akses administrator diperlukan.", "UNAUTHORIZED", 401);

  const raw = await request.json().catch(() => null);
  const parsed = menuItemSchema.safeParse(raw);
  if (!parsed.success) {
    return apiError(parsed.error.issues[0]?.message || "Data menu tidak valid.", "VALIDATION_ERROR", 400);
  }

  try {
    const saved = await upsertMenuItem(parsed.data);
    return apiSuccess(saved, "Menu berhasil disimpan.");
  } catch (err) {
    console.error("[API /api/admin/menus]", err);
    return apiError("Gagal menyimpan data menu.", "MENU_SAVE_ERROR", 500);
  }
}

export async function POST(request: Request) {
  return handleUpsert(request);
}

export async function PUT(request: Request) {
  return handleUpsert(request);
}

export async function DELETE(request: Request) {
  const user = await getAdminSessionFromRequest(request);
  if (!user) return apiError("Akses administrator diperlukan.", "UNAUTHORIZED", 401);

  const { searchParams } = new URL(request.url);
  const id = searchParams.get("id")?.trim();
  if (!id) return apiError("ID menu wajib disertakan.", "VALIDATION_ERROR", 400);

  try {
    await deleteMenuItem(id);
    return apiSuccess({ deleted: true, id }, "Menu berhasil dihapus.");
  } catch (err) {
    console.error("[API DELETE /api/admin/menus]", err);
    return apiError("Gagal menghapus menu.", "MENU_DELETE_ERROR", 500);
  }
}
