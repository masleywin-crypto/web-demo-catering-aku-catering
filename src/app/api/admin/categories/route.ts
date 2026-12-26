import { apiError, apiSuccess } from "@/lib/api-response";
import { getAdminSessionFromRequest } from "@/lib/auth";
import { deleteCategory, upsertCategory } from "@/lib/repositories";
import { categorySchema } from "@/lib/validation";

export const dynamic = "force-dynamic";

async function handleUpsert(request: Request) {
  const user = await getAdminSessionFromRequest(request);
  if (!user) return apiError("Akses administrator diperlukan.", "UNAUTHORIZED", 401);

  const raw = await request.json().catch(() => null);
  const parsed = categorySchema.safeParse(raw);
  if (!parsed.success) {
    return apiError(parsed.error.issues[0]?.message || "Kategori tidak valid.", "VALIDATION_ERROR", 400);
  }

  try {
    const saved = await upsertCategory(parsed.data);
    return apiSuccess(saved, "Kategori berhasil disimpan.");
  } catch (err) {
    console.error("[API /api/admin/categories]", err);
    return apiError("Gagal menyimpan kategori.", "CATEGORY_SAVE_ERROR", 500);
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
  if (!id) return apiError("ID kategori wajib disertakan.", "VALIDATION_ERROR", 400);

  try {
    const res = await deleteCategory(id);
    if (!res.deleted) {
      return apiError(res.reason || "Kategori tidak dapat dihapus.", "CATEGORY_IN_USE", 409);
    }
    return apiSuccess({ deleted: true, id }, "Kategori berhasil dihapus.");
  } catch (err) {
    console.error("[API DELETE /api/admin/categories]", err);
    return apiError("Gagal menghapus kategori.", "CATEGORY_DELETE_ERROR", 500);
  }
}
