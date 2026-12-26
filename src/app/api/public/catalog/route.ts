import { apiError, apiSuccess } from "@/lib/api-response";
import { getPublicCatalogData } from "@/lib/repositories";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const data = await getPublicCatalogData();
    return apiSuccess(data, "Katalog publik berhasil dimuat");
  } catch (err) {
    console.error("[API /api/public/catalog]", err);
    return apiError("Gagal memuat data katalog publik", "CATALOG_LOAD_ERROR", 500);
  }
}
