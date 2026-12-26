export type PriceUnit = "per_pax" | "per_box" | "per_item" | "per_package";

export type MenuAvailability = "available" | "limited" | "seasonal" | "unavailable";

export type ServiceTypeSlug =
  | "wedding"
  | "corporate"
  | "private-family"
  | "daily";

export type InquiryStatus =
  | "NEW"
  | "CONTACTED"
  | "DISCUSSING"
  | "QUOTATION_SENT"
  | "CONFIRMED"
  | "COMPLETED"
  | "CANCELLED";

export interface TrustIndicator {
  id: string;
  label: string;
  value: string;
  isVerified: boolean;
}

export interface BusinessSettings {
  brandName: string;
  tagline: string;
  editorialSubtitle: string;
  logoPath: string;
  whatsappNumber: string;
  phoneDisplay: string;
  email: string;
  address: string;
  operatingHours: string;
  instagramHandle: string;
  mapsEmbedLabel: string;
  heroHeadline: string;
  heroSubheadline: string;
  heroImagePath: string;
  aboutHeadline: string;
  aboutStory: string;
  aboutVision: string;
  aboutMission: string;
  aboutImagePath: string;
  ctaHeadline: string;
  ctaSubheadline: string;
  serviceChargePercent: number;
  taxPercent: number;
  deliveryFeeNote: string;
  paymentPolicy: string;
  cancellationPolicy: string;
  privacyIntro: string;
  termsIntro: string;
  showDemoBanner: boolean;
  demoBannerText: string;
  trustIndicators: TrustIndicator[];
  updatedAt: string;
}

export interface Category {
  id: string;
  slug: string;
  name: string;
  description: string;
  sortOrder: number;
  isActive: boolean;
}

export interface MenuItem {
  id: string;
  slug: string;
  name: string;
  categoryId: string;
  description: string;
  price: number | null;
  priceUnit: PriceUnit;
  minimumQty: number;
  availability: MenuAvailability;
  imagePath: string;
  imageAlt: string;
  tags: string[];
  serviceTypes: ServiceTypeSlug[];
  servingNotes: string;
  isFeatured: boolean;
  isActive: boolean;
  sortOrder: number;
}

export interface PackageItem {
  id: string;
  packageId: string;
  menuItemId: string;
  quantity: number;
  labelOverride: string;
  isOptional: boolean;
}

export interface CateringPackage {
  id: string;
  slug: string;
  name: string;
  serviceType: ServiceTypeSlug;
  description: string;
  price: number | null;
  priceUnit: PriceUnit;
  minGuests: number;
  includedServices: string[];
  limitations: string;
  imagePath: string;
  imageAlt: string;
  isFeatured: boolean;
  isActive: boolean;
  sortOrder: number;
  items?: PackageItem[];
}

export interface ServiceArea {
  id: string;
  region: string;
  deliveryFee: number | null;
  minOrder: number | null;
  conditions: string;
  isActive: boolean;
}

export interface GalleryItem {
  id: string;
  title: string;
  category: string;
  caption: string;
  description: string;
  imagePath: string;
  imageAlt: string;
  sortOrder: number;
  isPublished: boolean;
}

export interface Testimonial {
  id: string;
  displayName: string;
  eventType: string;
  reviewText: string;
  rating: number | null;
  source: string;
  permissionConfirmed: boolean;
  isPublished: boolean;
  isDemoData: boolean;
}

export interface FaqItem {
  id: string;
  question: string;
  answer: string;
  category: string;
  sortOrder: number;
  isPublished: boolean;
}

export interface InquiryItem {
  id: string;
  inquiryId: string;
  refType: "menu" | "package";
  refId: string;
  refNameSnapshot: string;
  qty: number;
  unitPriceSnapshot: number | null;
  priceUnitSnapshot: PriceUnit;
  lineTotal: number | null;
}

export interface Inquiry {
  id: string;
  customerName: string;
  phone: string;
  email: string;
  eventType: ServiceTypeSlug;
  eventDate: string;
  location: string;
  guestCount: number;
  notes: string;
  status: InquiryStatus;
  internalNotes: string;
  subtotalEstimate: number | null;
  serviceChargeEstimate: number | null;
  taxEstimate: number | null;
  estimateTotal: number | null;
  hasUnpricedItems: boolean;
  deliveryFeeStatus: "to_be_confirmed" | "included";
  sourcePage: string;
  createdAt: string;
  updatedAt: string;
  items: InquiryItem[];
}

export interface ServiceDefinition {
  slug: ServiceTypeSlug;
  title: string;
  shortTitle: string;
  eyebrow: string;
  summary: string;
  description: string;
  formats: string[];
  idealFor: string[];
  minGuestNote: string;
  imagePath: string;
  imageAlt: string;
  galleryCategory: string;
}

export interface DemoStoreSchema {
  settings: BusinessSettings;
  categories: Category[];
  menuItems: MenuItem[];
  packages: CateringPackage[];
  packageItems: PackageItem[];
  serviceAreas: ServiceArea[];
  gallery: GalleryItem[];
  testimonials: Testimonial[];
  faqs: FaqItem[];
  inquiries: Inquiry[];
}

export interface ApiResponse<T = unknown> {
  success: boolean;
  message: string;
  data: T | null;
  errorCode?: string | null;
}
