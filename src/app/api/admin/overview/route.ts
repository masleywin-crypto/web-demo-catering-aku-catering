import { apiError, apiSuccess } from "@/lib/api-response";
import { getAdminSessionFromRequest } from "@/lib/auth";
import { getActiveBackendName, getAllStoreData } from "@/lib/repositories";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const user = await getAdminSessionFromRequest(request);
  if (!user) {
    return apiError("Akses administrator diperlukan.", "UNAUTHORIZED", 401);
  }

  try {
    const store = await getAllStoreData();
    const statusCounts = store.inquiries.reduce<Record<string, number>>((acc, inq) => {
      acc[inq.status] = (acc[inq.status] || 0) + 1;
      return acc;
    }, {});

    return apiSuccess(
      {
        backend: getActiveBackendName(),
        stats: {
          totalInquiries: store.inquiries.length,
          statusCounts,
          activeMenus: store.menuItems.filter((m) => m.isActive).length,
          totalMenus: store.menuItems.length,
          activePackages: store.packages.filter((p) => p.isActive).length,
          activeAreas: store.serviceAreas.filter((a) => a.isActive).length,
          publishedGallery: store.gallery.filter((g) => g.isPublished).length,
          publishedFaqs: store.faqs.filter((f) => f.isPublished).length,
          publishedTestimonials: store.testimonials.filter((t) => t.isPublished).length,
        },
        recentInquiries: store.inquiries.slice(0, 8),
        store,
      },
      "Data dashboard admin berhasil dimuat"
    );
  } catch (err) {
    console.error("[API GET /api/admin/overview]", err);
    return apiError("Gagal memuat ringkasan dashboard.", "ADMIN_OVERVIEW_ERROR", 500);
  }
}
