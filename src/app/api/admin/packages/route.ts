import { apiError, apiSuccess } from "@/lib/api-response";
import { getAdminSessionFromRequest } from "@/lib/auth";
import { deletePackage, upsertPackage } from "@/lib/repositories";
import { packageSchema } from "@/lib/validation";

export const dynamic = "force-dynamic";

async function handleUpsert(request: Request) {
  const user = await getAdminSessionFromRequest(request);
  if (!user) return apiError("Akses administrator diperlukan.", "UNAUTHORIZED", 401);

  const raw = await request.json().catch(() => null);
  const parsed = packageSchema.safeParse(raw);
  if (!parsed.success) {
    return apiError(parsed.error.issues[0]?.message || "Data paket tidak valid.", "VALIDATION_ERROR", 400);
  }

  try {
    const saved = await upsertPackage(parsed.data);
    return apiSuccess(saved, "Paket berhasil disimpan.");
  } catch (err) {
    console.error("[API /api/admin/packages]", err);
    return apiError("Gagal menyimpan data paket.", "PACKAGE_SAVE_ERROR", 500);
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
  if (!id) return apiError("ID paket wajib disertakan.", "VALIDATION_ERROR", 400);

  try {
    await deletePackage(id);
    return apiSuccess({ deleted: true, id }, "Paket berhasil dihapus.");
  } catch (err) {
    console.error("[API DELETE /api/admin/packages]", err);
    return apiError("Gagal menghapus paket.", "PACKAGE_DELETE_ERROR", 500);
  }
}
