import { apiError, apiSuccess } from "@/lib/api-response";
import { getAdminSessionFromRequest } from "@/lib/auth";
import {
  deleteFaq,
  deleteGalleryItem,
  deleteServiceArea,
  deleteTestimonial,
  upsertFaq,
  upsertGalleryItem,
  upsertServiceArea,
  upsertTestimonial,
} from "@/lib/repositories";
import {
  faqSchema,
  galleryItemSchema,
  serviceAreaSchema,
  testimonialSchema,
} from "@/lib/validation";

export const dynamic = "force-dynamic";

type ContentEntity = "gallery" | "testimonial" | "faq" | "serviceArea";

async function handleUpsert(request: Request) {
  const user = await getAdminSessionFromRequest(request);
  if (!user) return apiError("Akses administrator diperlukan.", "UNAUTHORIZED", 401);

  const raw = (await request.json().catch(() => null)) as {
    entity?: ContentEntity;
    payload?: unknown;
  } | null;

  if (!raw?.entity || raw.payload === undefined) {
    return apiError("Entity dan payload wajib disertakan.", "VALIDATION_ERROR", 400);
  }

  try {
    switch (raw.entity) {
      case "gallery": {
        const parsed = galleryItemSchema.safeParse(raw.payload);
        if (!parsed.success) {
          return apiError(parsed.error.issues[0]?.message || "Data galeri tidak valid.", "VALIDATION_ERROR", 400);
        }
        return apiSuccess(await upsertGalleryItem(parsed.data), "Item galeri berhasil disimpan.");
      }
      case "testimonial": {
        const parsed = testimonialSchema.safeParse(raw.payload);
        if (!parsed.success) {
          return apiError(parsed.error.issues[0]?.message || "Data testimoni tidak valid.", "VALIDATION_ERROR", 400);
        }
        return apiSuccess(await upsertTestimonial(parsed.data), "Testimoni berhasil disimpan.");
      }
      case "faq": {
        const parsed = faqSchema.safeParse(raw.payload);
        if (!parsed.success) {
          return apiError(parsed.error.issues[0]?.message || "Data FAQ tidak valid.", "VALIDATION_ERROR", 400);
        }
        return apiSuccess(await upsertFaq(parsed.data), "FAQ berhasil disimpan.");
      }
      case "serviceArea": {
        const parsed = serviceAreaSchema.safeParse(raw.payload);
        if (!parsed.success) {
          return apiError(parsed.error.issues[0]?.message || "Data area layanan tidak valid.", "VALIDATION_ERROR", 400);
        }
        return apiSuccess(await upsertServiceArea(parsed.data), "Area layanan berhasil disimpan.");
      }
      default:
        return apiError("Entity konten tidak dikenal.", "UNKNOWN_ENTITY", 400);
    }
  } catch (err) {
    console.error("[API /api/admin/content]", err);
    return apiError("Gagal menyimpan konten.", "CONTENT_SAVE_ERROR", 500);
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
  const entity = searchParams.get("entity") as ContentEntity | null;
  const id = searchParams.get("id")?.trim();

  if (!entity || !id) {
    return apiError("Parameter entity dan id wajib disertakan.", "VALIDATION_ERROR", 400);
  }

  try {
    switch (entity) {
      case "gallery":
        await deleteGalleryItem(id);
        break;
      case "testimonial":
        await deleteTestimonial(id);
        break;
      case "faq":
        await deleteFaq(id);
        break;
      case "serviceArea":
        await deleteServiceArea(id);
        break;
      default:
        return apiError("Entity konten tidak dikenal.", "UNKNOWN_ENTITY", 400);
    }
    return apiSuccess({ deleted: true, entity, id }, "Konten berhasil dihapus.");
  } catch (err) {
    console.error("[API DELETE /api/admin/content]", err);
    return apiError("Gagal menghapus konten.", "CONTENT_DELETE_ERROR", 500);
  }
}
