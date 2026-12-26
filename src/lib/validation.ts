import { z } from "zod";

const safeImagePathSchema = z
  .string()
  .trim()
  .min(1, "Path gambar wajib diisi")
  .refine(
    (val) => val.startsWith("/images/") && !val.includes("..") && !val.includes("\\"),
    "Path gambar harus berada di dalam folder /images/ lokal"
  );

export const priceUnitSchema = z.enum(["per_pax", "per_box", "per_item", "per_package"]);
export const availabilitySchema = z.enum(["available", "limited", "seasonal", "unavailable"]);
export const serviceTypeSchema = z.enum([
  "wedding",
  "corporate",
  "private-family",
  "daily",
]);
export const inquiryStatusSchema = z.enum([
  "NEW",
  "CONTACTED",
  "DISCUSSING",
  "QUOTATION_SENT",
  "CONFIRMED",
  "COMPLETED",
  "CANCELLED",
]);

export const inquirySelectionSchema = z.object({
  refType: z.enum(["menu", "package"]),
  refId: z.string().trim().min(1).max(100),
  qty: z.number().int().min(1).max(10000),
});

export const createInquirySchema = z.object({
  customerName: z.string().trim().min(2, "Nama lengkap minimal 2 karakter").max(120),
  phone: z
    .string()
    .trim()
    .min(8, "Nomor WhatsApp/telepon tidak valid")
    .max(25)
    .regex(/^[+\d\s()-]+$/, "Nomor telepon hanya boleh berisi angka dan simbol +, -, ()"),
  email: z
    .string()
    .trim()
    .email("Format email tidak valid")
    .max(150)
    .optional()
    .or(z.literal("")),
  eventType: serviceTypeSchema,
  eventDate: z
    .string()
    .trim()
    .regex(/^\d{4}-\d{2}-\d{2}$/, "Format tanggal harus YYYY-MM-DD"),
  location: z.string().trim().min(3, "Lokasi acara wajib diisi").max(200),
  guestCount: z.number().int().min(1, "Jumlah tamu minimal 1").max(20000),
  notes: z.string().trim().max(1500).optional().or(z.literal("")),
  sourcePage: z.string().trim().max(120).optional().or(z.literal("")),
  website: z.string().max(0, "Spam terdeteksi").optional().or(z.literal("")), // honeypot
  items: z.array(inquirySelectionSchema).max(50),
});

export const updateInquirySchema = z.object({
  status: inquiryStatusSchema.optional(),
  internalNotes: z.string().trim().max(2000).optional(),
});

export const loginSchema = z.object({
  email: z.string().trim().email("Email tidak valid"),
  password: z.string().min(1, "Kata sandi wajib diisi").max(200),
});

export const categorySchema = z.object({
  id: z.string().trim().optional(),
  slug: z.string().trim().min(1).max(100).optional(),
  name: z.string().trim().min(2, "Nama kategori minimal 2 karakter").max(100),
  description: z.string().trim().max(400).default(""),
  sortOrder: z.number().int().min(0).max(999).default(1),
  isActive: z.boolean().default(true),
});

export const menuItemSchema = z.object({
  id: z.string().trim().optional(),
  slug: z.string().trim().min(1).max(120).optional(),
  name: z.string().trim().min(2, "Nama menu minimal 2 karakter").max(140),
  categoryId: z.string().trim().min(1, "Kategori wajib dipilih"),
  description: z.string().trim().min(5, "Deskripsi minimal 5 karakter").max(1000),
  price: z.number().int().min(0).max(500000000).nullable(),
  priceUnit: priceUnitSchema,
  minimumQty: z.number().int().min(1).max(10000).default(10),
  availability: availabilitySchema.default("available"),
  imagePath: safeImagePathSchema,
  imageAlt: z.string().trim().min(2, "Alt text gambar wajib diisi").max(220),
  tags: z.array(z.string().trim().min(1).max(40)).max(12).default([]),
  serviceTypes: z.array(serviceTypeSchema).min(1).default(["corporate"]),
  servingNotes: z.string().trim().max(400).default(""),
  isFeatured: z.boolean().default(false),
  isActive: z.boolean().default(true),
  sortOrder: z.number().int().min(0).max(999).default(1),
});

export const packageItemInputSchema = z.object({
  id: z.string().trim().optional(),
  menuItemId: z.string().trim().min(1),
  quantity: z.number().int().min(1).max(1000).default(1),
  labelOverride: z.string().trim().max(120).default(""),
  isOptional: z.boolean().default(false),
});

export const packageSchema = z.object({
  id: z.string().trim().optional(),
  slug: z.string().trim().min(1).max(120).optional(),
  name: z.string().trim().min(2, "Nama paket minimal 2 karakter").max(140),
  serviceType: serviceTypeSchema,
  description: z.string().trim().min(5, "Deskripsi minimal 5 karakter").max(1000),
  price: z.number().int().min(0).max(500000000).nullable(),
  priceUnit: priceUnitSchema,
  minGuests: z.number().int().min(1).max(10000).default(30),
  includedServices: z.array(z.string().trim().min(1).max(160)).max(20).default([]),
  limitations: z.string().trim().max(500).default(""),
  imagePath: safeImagePathSchema,
  imageAlt: z.string().trim().min(2, "Alt text gambar wajib diisi").max(220),
  isFeatured: z.boolean().default(false),
  isActive: z.boolean().default(true),
  sortOrder: z.number().int().min(0).max(999).default(1),
  items: z.array(packageItemInputSchema).max(30).default([]),
});

export const serviceAreaSchema = z.object({
  id: z.string().trim().optional(),
  region: z.string().trim().min(2, "Nama wilayah minimal 2 karakter").max(120),
  deliveryFee: z.number().int().min(0).max(50000000).nullable(),
  minOrder: z.number().int().min(0).max(500000000).nullable(),
  conditions: z.string().trim().max(400).default(""),
  isActive: z.boolean().default(true),
});

export const galleryItemSchema = z.object({
  id: z.string().trim().optional(),
  title: z.string().trim().min(2, "Judul galeri wajib diisi").max(120),
  category: z.string().trim().min(2).max(60),
  caption: z.string().trim().max(240).default(""),
  description: z.string().trim().max(600).default(""),
  imagePath: safeImagePathSchema,
  imageAlt: z.string().trim().min(2).max(220),
  sortOrder: z.number().int().min(0).max(999).default(1),
  isPublished: z.boolean().default(true),
});

export const testimonialSchema = z.object({
  id: z.string().trim().optional(),
  displayName: z.string().trim().min(2).max(100),
  eventType: z.string().trim().min(2).max(80),
  reviewText: z.string().trim().min(10).max(800),
  rating: z.number().int().min(1).max(5).nullable(),
  source: z.string().trim().max(80).default("Konfirmasi Klien"),
  permissionConfirmed: z.boolean().default(false),
  isPublished: z.boolean().default(false),
  isDemoData: z.boolean().default(true),
});

export const faqSchema = z.object({
  id: z.string().trim().optional(),
  question: z.string().trim().min(5).max(300),
  answer: z.string().trim().min(5).max(1500),
  category: z.string().trim().min(2).max(80),
  sortOrder: z.number().int().min(0).max(999).default(1),
  isPublished: z.boolean().default(true),
});

export const trustIndicatorSchema = z.object({
  id: z.string().trim().min(1),
  label: z.string().trim().min(1).max(80),
  value: z.string().trim().min(1).max(40),
  isVerified: z.boolean().default(false),
});

export const businessSettingsSchema = z.object({
  brandName: z.string().trim().min(2).max(80),
  tagline: z.string().trim().min(2).max(120),
  editorialSubtitle: z.string().trim().max(120),
  logoPath: safeImagePathSchema,
  whatsappNumber: z.string().trim().min(8).max(25),
  phoneDisplay: z.string().trim().min(6).max(40),
  email: z.string().trim().email().max(120),
  address: z.string().trim().min(5).max(300),
  operatingHours: z.string().trim().min(3).max(160),
  instagramHandle: z.string().trim().max(80),
  mapsEmbedLabel: z.string().trim().max(160),
  heroHeadline: z.string().trim().min(4).max(160),
  heroSubheadline: z.string().trim().min(10).max(400),
  heroImagePath: safeImagePathSchema,
  aboutHeadline: z.string().trim().min(4).max(160),
  aboutStory: z.string().trim().min(10).max(2000),
  aboutVision: z.string().trim().max(500),
  aboutMission: z.string().trim().max(1000),
  aboutImagePath: safeImagePathSchema,
  ctaHeadline: z.string().trim().min(4).max(160),
  ctaSubheadline: z.string().trim().max(400),
  serviceChargePercent: z.number().min(0).max(50),
  taxPercent: z.number().min(0).max(30),
  deliveryFeeNote: z.string().trim().max(400),
  paymentPolicy: z.string().trim().max(1000),
  cancellationPolicy: z.string().trim().max(1000),
  privacyIntro: z.string().trim().max(2000),
  termsIntro: z.string().trim().max(2000),
  showDemoBanner: z.boolean(),
  demoBannerText: z.string().trim().max(260),
  trustIndicators: z.array(trustIndicatorSchema).max(6),
});
