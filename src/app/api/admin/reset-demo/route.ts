import { apiError, apiSuccess } from "@/lib/api-response";
import { getAdminSessionFromRequest } from "@/lib/auth";
import { resetDemoData } from "@/lib/repositories";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  const user = await getAdminSessionFromRequest(request);
  if (!user) return apiError("Akses administrator diperlukan.", "UNAUTHORIZED", 401);

  try {
    const seed = await resetDemoData();
    return apiSuccess(
      { updatedAt: seed.settings.updatedAt },
      "Data demo berhasil direset ke kondisi awal."
    );
  } catch (err) {
    console.error("[API POST /api/admin/reset-demo]", err);
    return apiError(
      err instanceof Error ? err.message : "Gagal mereset data demo.",
      "RESET_DEMO_ERROR",
      400
    );
  }
}
