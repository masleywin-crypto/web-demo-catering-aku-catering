import {
  mutateLocalStore,
  readLocalStore,
  resetLocalStoreToSeed,
} from "./local-store";
import { callGasBackend } from "./sheets-adapter";
import { generateId, slugify } from "../utils";
import type {
  BusinessSettings,
  Category,
  CateringPackage,
  DemoStoreSchema,
  FaqItem,
  GalleryItem,
  Inquiry,
  InquiryStatus,
  MenuItem,
  PackageItem,
  ServiceArea,
  Testimonial,
} from "../types";

function isSheetsBackend(): boolean {
  return process.env.DATA_BACKEND === "sheets";
}

export async function getAllStoreData(): Promise<DemoStoreSchema> {
  if (isSheetsBackend()) {
    return callGasBackend<DemoStoreSchema>("get_all");
  }
  return readLocalStore();
}

export async function getPublicCatalogData() {
  const store = await getAllStoreData();
  const activeCategories = [...store.categories]
    .filter((c) => c.isActive)
    .sort((a, b) => a.sortOrder - b.sortOrder);
  const activeCategoryIds = new Set(activeCategories.map((c) => c.id));

  const validServiceTypes = new Set(["wedding", "corporate", "private-family", "daily"]);
  const activeMenus = [...store.menuItems]
    .filter((m) => m.isActive && activeCategoryIds.has(m.categoryId))
    .map((m) => {
      const cleaned = m.serviceTypes.filter((st) => validServiceTypes.has(st));
      return {
        ...m,
        serviceTypes: cleaned.length > 0 ? cleaned : (["corporate"] as MenuItem["serviceTypes"]),
      };
    })
    .sort((a, b) => a.sortOrder - b.sortOrder);

  const packagesWithItems: CateringPackage[] = [...store.packages]
    .filter((p) => p.isActive && validServiceTypes.has(p.serviceType))
    .sort((a, b) => a.sortOrder - b.sortOrder)
    .map((pkg) => ({
      ...pkg,
      items: store.packageItems.filter((pi) => pi.packageId === pkg.id),
    }));

  return {
    settings: store.settings,
    categories: activeCategories,
    menuItems: activeMenus,
    packages: packagesWithItems,
    serviceAreas: store.serviceAreas.filter((a) => a.isActive),
    gallery: [...store.gallery]
      .filter((g) => g.isPublished)
      .sort((a, b) => a.sortOrder - b.sortOrder),
    testimonials: store.testimonials.filter(
      (t) => t.isPublished && t.permissionConfirmed
    ),
    faqs: [...store.faqs]
      .filter((f) => f.isPublished)
      .sort((a, b) => a.sortOrder - b.sortOrder),
  };
}

function replaceBrandReferences(text: string, oldBrand: string, newBrand: string): string {
  const from = oldBrand.trim();
  const to = newBrand.trim();
  if (!from || !to || from === to || from.length < 2) return text;
  const escaped = from.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  return text.replace(new RegExp(escaped, "gi"), to);
}

export async function saveSettings(
  nextFields: Omit<BusinessSettings, "updatedAt">
): Promise<BusinessSettings> {
  if (isSheetsBackend()) {
    const updated: BusinessSettings = {
      ...nextFields,
      updatedAt: new Date().toISOString(),
    };
    return callGasBackend<BusinessSettings>("save_settings", { settings: updated });
  }

  return mutateLocalStore((current) => {
    const oldBrand = current.settings.brandName;
    const newBrand = nextFields.brandName;
    const synced: BusinessSettings = {
      ...nextFields,
      heroHeadline: replaceBrandReferences(nextFields.heroHeadline, oldBrand, newBrand),
      heroSubheadline: replaceBrandReferences(nextFields.heroSubheadline, oldBrand, newBrand),
      aboutHeadline: replaceBrandReferences(nextFields.aboutHeadline, oldBrand, newBrand),
      aboutStory: replaceBrandReferences(nextFields.aboutStory, oldBrand, newBrand),
      aboutVision: replaceBrandReferences(nextFields.aboutVision, oldBrand, newBrand),
      aboutMission: replaceBrandReferences(nextFields.aboutMission, oldBrand, newBrand),
      ctaHeadline: replaceBrandReferences(nextFields.ctaHeadline, oldBrand, newBrand),
      ctaSubheadline: replaceBrandReferences(nextFields.ctaSubheadline, oldBrand, newBrand),
      privacyIntro: replaceBrandReferences(nextFields.privacyIntro, oldBrand, newBrand),
      termsIntro: replaceBrandReferences(nextFields.termsIntro, oldBrand, newBrand),
      demoBannerText: replaceBrandReferences(nextFields.demoBannerText, oldBrand, newBrand),
      updatedAt: new Date().toISOString(),
    };
    const syncedFaqs = current.faqs.map((f) => ({
      ...f,
      question: replaceBrandReferences(f.question, oldBrand, newBrand),
      answer: replaceBrandReferences(f.answer, oldBrand, newBrand),
    }));
    return {
      next: { ...current, settings: synced, faqs: syncedFaqs },
      result: synced,
    };
  });
}

export async function upsertCategory(
  input: Omit<Category, "id" | "slug"> & { id?: string; slug?: string }
): Promise<Category> {
  const record: Category = {
    id: input.id || generateId("CAT"),
    slug: slugify(input.slug || input.name),
    name: input.name,
    description: input.description,
    sortOrder: input.sortOrder,
    isActive: input.isActive,
  };

  if (isSheetsBackend()) {
    return callGasBackend<Category>("upsert_category", { category: record });
  }

  return mutateLocalStore((current) => {
    const exists = current.categories.some((c) => c.id === record.id);
    const categories = exists
      ? current.categories.map((c) => (c.id === record.id ? record : c))
      : [...current.categories, record];
    return { next: { ...current, categories }, result: record };
  });
}

export async function deleteCategory(id: string): Promise<{ deleted: boolean; reason?: string }> {
  if (isSheetsBackend()) {
    return callGasBackend("delete_category", { id });
  }

  return mutateLocalStore<{ deleted: boolean; reason?: string }>((current) => {
    const inUse = current.menuItems.some((m) => m.categoryId === id);
    if (inUse) {
      return {
        next: current,
        result: {
          deleted: false,
          reason:
            "Kategori masih digunakan oleh satu atau lebih menu. Nonaktifkan atau pindahkan menu terlebih dahulu.",
        },
      };
    }
    return {
      next: {
        ...current,
        categories: current.categories.filter((c) => c.id !== id),
      },
      result: { deleted: true },
    };
  });
}

export async function upsertMenuItem(
  input: Omit<MenuItem, "id" | "slug"> & { id?: string; slug?: string }
): Promise<MenuItem> {
  const record: MenuItem = {
    id: input.id || generateId("MENU"),
    slug: slugify(input.slug || input.name),
    name: input.name,
    categoryId: input.categoryId,
    description: input.description,
    price: input.price,
    priceUnit: input.priceUnit,
    minimumQty: input.minimumQty,
    availability: input.availability,
    imagePath: input.imagePath,
    imageAlt: input.imageAlt,
    tags: input.tags,
    serviceTypes: input.serviceTypes,
    servingNotes: input.servingNotes,
    isFeatured: input.isFeatured,
    isActive: input.isActive,
    sortOrder: input.sortOrder,
  };

  if (isSheetsBackend()) {
    return callGasBackend<MenuItem>("upsert_menu", { menuItem: record });
  }

  return mutateLocalStore((current) => {
    const existing = current.menuItems.find((m) => m.id === record.id);
    // Avoid slug collisions on create/update
    let finalRecord = record;
    const slugTaken = current.menuItems.some(
      (m) => m.slug === record.slug && m.id !== record.id
    );
    if (slugTaken) {
      finalRecord = {
        ...record,
        slug: `${record.slug}-${record.id.slice(-4).toLowerCase()}`,
      };
    }
    const menuItems = existing
      ? current.menuItems.map((m) => (m.id === finalRecord.id ? finalRecord : m))
      : [...current.menuItems, finalRecord];

    // Keep package item display labels in sync when a menu item is renamed
    const packageItems =
      existing && existing.name !== finalRecord.name
        ? current.packageItems.map((pi) => {
            if (pi.menuItemId !== finalRecord.id) return pi;
            if (!pi.labelOverride || pi.labelOverride === existing.name) {
              return { ...pi, labelOverride: finalRecord.name };
            }
            if (pi.labelOverride.includes(existing.name)) {
              return {
                ...pi,
                labelOverride: pi.labelOverride.replace(existing.name, finalRecord.name),
              };
            }
            return pi;
          })
        : current.packageItems;

    return { next: { ...current, menuItems, packageItems }, result: finalRecord };
  });
}

export async function deleteMenuItem(id: string): Promise<boolean> {
  if (isSheetsBackend()) {
    const res = await callGasBackend<{ deleted: boolean }>("delete_menu", { id });
    return res.deleted;
  }

  return mutateLocalStore((current) => ({
    next: {
      ...current,
      menuItems: current.menuItems.filter((m) => m.id !== id),
      packageItems: current.packageItems.filter((pi) => pi.menuItemId !== id),
    },
    result: true,
  }));
}

export async function upsertPackage(
  input: Omit<CateringPackage, "id" | "slug" | "items"> & {
    id?: string;
    slug?: string;
    items: Omit<PackageItem, "id" | "packageId">[];
  }
): Promise<CateringPackage> {
  const pkgId = input.id || generateId("PKG");
  const pkgRecord: CateringPackage = {
    id: pkgId,
    slug: slugify(input.slug || input.name),
    name: input.name,
    serviceType: input.serviceType,
    description: input.description,
    price: input.price,
    priceUnit: input.priceUnit,
    minGuests: input.minGuests,
    includedServices: input.includedServices,
    limitations: input.limitations,
    imagePath: input.imagePath,
    imageAlt: input.imageAlt,
    isFeatured: input.isFeatured,
    isActive: input.isActive,
    sortOrder: input.sortOrder,
  };

  const nextPkgItems: PackageItem[] = input.items.map((item) => ({
    id: generateId("PI"),
    packageId: pkgId,
    menuItemId: item.menuItemId,
    quantity: item.quantity,
    labelOverride: item.labelOverride,
    isOptional: item.isOptional,
  }));

  if (isSheetsBackend()) {
    return callGasBackend<CateringPackage>("upsert_package", {
      pkg: pkgRecord,
      items: nextPkgItems,
    });
  }

  return mutateLocalStore((current) => {
    const slugTaken = current.packages.some(
      (p) => p.slug === pkgRecord.slug && p.id !== pkgRecord.id
    );
    const finalPkg = slugTaken
      ? { ...pkgRecord, slug: `${pkgRecord.slug}-${pkgRecord.id.slice(-4).toLowerCase()}` }
      : pkgRecord;
    const exists = current.packages.some((p) => p.id === finalPkg.id);
    const packages = exists
      ? current.packages.map((p) => (p.id === finalPkg.id ? finalPkg : p))
      : [...current.packages, finalPkg];
    const packageItems = [
      ...current.packageItems.filter((pi) => pi.packageId !== finalPkg.id),
      ...nextPkgItems,
    ];
    return {
      next: { ...current, packages, packageItems },
      result: { ...finalPkg, items: nextPkgItems },
    };
  });
}

export async function deletePackage(id: string): Promise<boolean> {
  if (isSheetsBackend()) {
    const res = await callGasBackend<{ deleted: boolean }>("delete_package", { id });
    return res.deleted;
  }

  return mutateLocalStore((current) => ({
    next: {
      ...current,
      packages: current.packages.filter((p) => p.id !== id),
      packageItems: current.packageItems.filter((pi) => pi.packageId !== id),
    },
    result: true,
  }));
}

export async function upsertServiceArea(
  input: Omit<ServiceArea, "id"> & { id?: string }
): Promise<ServiceArea> {
  const record: ServiceArea = { ...input, id: input.id || generateId("AREA") };
  if (isSheetsBackend()) {
    return callGasBackend<ServiceArea>("upsert_service_area", { area: record });
  }
  return mutateLocalStore((current) => {
    const exists = current.serviceAreas.some((a) => a.id === record.id);
    const serviceAreas = exists
      ? current.serviceAreas.map((a) => (a.id === record.id ? record : a))
      : [...current.serviceAreas, record];
    return { next: { ...current, serviceAreas }, result: record };
  });
}

export async function deleteServiceArea(id: string): Promise<boolean> {
  if (isSheetsBackend()) {
    await callGasBackend("delete_service_area", { id });
    return true;
  }
  return mutateLocalStore((current) => ({
    next: {
      ...current,
      serviceAreas: current.serviceAreas.filter((a) => a.id !== id),
    },
    result: true,
  }));
}

export async function upsertGalleryItem(
  input: Omit<GalleryItem, "id"> & { id?: string }
): Promise<GalleryItem> {
  const record: GalleryItem = { ...input, id: input.id || generateId("GAL") };
  if (isSheetsBackend()) {
    return callGasBackend<GalleryItem>("upsert_gallery", { item: record });
  }
  return mutateLocalStore((current) => {
    const exists = current.gallery.some((g) => g.id === record.id);
    const gallery = exists
      ? current.gallery.map((g) => (g.id === record.id ? record : g))
      : [...current.gallery, record];
    return { next: { ...current, gallery }, result: record };
  });
}

export async function deleteGalleryItem(id: string): Promise<boolean> {
  if (isSheetsBackend()) {
    await callGasBackend("delete_gallery", { id });
    return true;
  }
  return mutateLocalStore((current) => ({
    next: { ...current, gallery: current.gallery.filter((g) => g.id !== id) },
    result: true,
  }));
}

export async function upsertTestimonial(
  input: Omit<Testimonial, "id"> & { id?: string }
): Promise<Testimonial> {
  const record: Testimonial = { ...input, id: input.id || generateId("TESTI") };
  if (isSheetsBackend()) {
    return callGasBackend<Testimonial>("upsert_testimonial", { item: record });
  }
  return mutateLocalStore((current) => {
    const exists = current.testimonials.some((t) => t.id === record.id);
    const testimonials = exists
      ? current.testimonials.map((t) => (t.id === record.id ? record : t))
      : [...current.testimonials, record];
    return { next: { ...current, testimonials }, result: record };
  });
}

export async function deleteTestimonial(id: string): Promise<boolean> {
  if (isSheetsBackend()) {
    await callGasBackend("delete_testimonial", { id });
    return true;
  }
  return mutateLocalStore((current) => ({
    next: {
      ...current,
      testimonials: current.testimonials.filter((t) => t.id !== id),
    },
    result: true,
  }));
}

export async function upsertFaq(
  input: Omit<FaqItem, "id"> & { id?: string }
): Promise<FaqItem> {
  const record: FaqItem = { ...input, id: input.id || generateId("FAQ") };
  if (isSheetsBackend()) {
    return callGasBackend<FaqItem>("upsert_faq", { item: record });
  }
  return mutateLocalStore((current) => {
    const exists = current.faqs.some((f) => f.id === record.id);
    const faqs = exists
      ? current.faqs.map((f) => (f.id === record.id ? record : f))
      : [...current.faqs, record];
    return { next: { ...current, faqs }, result: record };
  });
}

export async function deleteFaq(id: string): Promise<boolean> {
  if (isSheetsBackend()) {
    await callGasBackend("delete_faq", { id });
    return true;
  }
  return mutateLocalStore((current) => ({
    next: { ...current, faqs: current.faqs.filter((f) => f.id !== id) },
    result: true,
  }));
}

export async function createInquiryRecord(inquiry: Inquiry): Promise<Inquiry> {
  if (isSheetsBackend()) {
    return callGasBackend<Inquiry>("create_inquiry", { inquiry });
  }
  return mutateLocalStore((current) => ({
    next: {
      ...current,
      inquiries: [inquiry, ...current.inquiries],
    },
    result: inquiry,
  }));
}

export async function updateInquiryRecord(
  id: string,
  patch: { status?: InquiryStatus; internalNotes?: string }
): Promise<Inquiry | null> {
  if (isSheetsBackend()) {
    return callGasBackend<Inquiry | null>("update_inquiry", { id, patch });
  }
  return mutateLocalStore((current) => {
    const target = current.inquiries.find((inq) => inq.id === id);
    if (!target) {
      return { next: current, result: null };
    }
    const updated: Inquiry = {
      ...target,
      ...(patch.status !== undefined ? { status: patch.status } : {}),
      ...(patch.internalNotes !== undefined ? { internalNotes: patch.internalNotes } : {}),
      updatedAt: new Date().toISOString(),
    };
    return {
      next: {
        ...current,
        inquiries: current.inquiries.map((inq) => (inq.id === id ? updated : inq)),
      },
      result: updated,
    };
  });
}

export async function resetDemoData(): Promise<DemoStoreSchema> {
  if (isSheetsBackend()) {
    throw new Error("Reset demo hanya tersedia pada mode penyimpanan lokal (DATA_BACKEND=local).");
  }
  return resetLocalStoreToSeed();
}

export function getActiveBackendName(): "local" | "sheets" {
  return isSheetsBackend() ? "sheets" : "local";
}
