export const FALLBACK_IMAGE_PATH = "/images/placeholders/editorial-fallback.svg";

export interface LocalImageAsset {
  path: string;
  label: string;
  folder: "logo" | "hero" | "menu" | "packages" | "services" | "gallery" | "about" | "placeholders";
}

export const LOCAL_IMAGE_ASSETS: LocalImageAsset[] = [
  { path: "/images/logo/aku-catering-logo.jpg", label: "Logo Aku Catering (Upload)", folder: "logo" },
  { path: "/images/hero/hero-banquet.jpg", label: "Hero — Meja Jamuan Editorial", folder: "hero" },
  { path: "/images/menu/nasi-liwet-royal.jpg", label: "Menu — Nasi Liwet Komplit Royal", folder: "menu" },
  { path: "/images/menu/rendang-wagyu.jpg", label: "Menu — Rendang Wagyu Premium", folder: "menu" },
  { path: "/images/menu/sate-ayam-madura.jpg", label: "Menu — Sate Ayam Madura Signature", folder: "menu" },
  { path: "/images/menu/salmon-sambal-matah.jpg", label: "Menu — Salmon Bakar Sambal Matah", folder: "menu" },
  { path: "/images/menu/snack-box-artisan.jpg", label: "Menu — Kue Tampah & Snack Box Artisan", folder: "menu" },
  { path: "/images/menu/dessert-table.jpg", label: "Menu — Dessert Table Nusantara", folder: "menu" },
  { path: "/images/menu/bento-nusantara.jpg", label: "Menu — Bento Rice Box Nusantara", folder: "menu" },
  { path: "/images/menu/Ayam_Bakar.png", label: "Menu — Ayam Bakar (Upload)", folder: "menu" },
  { path: "/images/menu/Ayam_Balado.png", label: "Menu — Ayam Balado (Upload)", folder: "menu" },
  { path: "/images/menu/Ayam_geprek.png", label: "Menu — Ayam Geprek (Upload)", folder: "menu" },
  { path: "/images/menu/Ayam_Kecap.png", label: "Menu — Ayam Kecap (Upload)", folder: "menu" },
  { path: "/images/menu/Ayam_Kremes.png", label: "Menu — Ayam Kremes (Upload)", folder: "menu" },
  { path: "/images/menu/Bebek_Goreng.png", label: "Menu — Bebek Goreng (Upload)", folder: "menu" },
  { path: "/images/menu/Cumi.png", label: "Menu — Cumi (Upload)", folder: "menu" },
  { path: "/images/menu/Ikan_Bakar.png", label: "Menu — Ikan Bakar (Upload)", folder: "menu" },
  { path: "/images/menu/Ikan_Gurame.png", label: "Menu — Ikan Gurame (Upload)", folder: "menu" },
  { path: "/images/menu/Nasi_Ayam_Suwir.png", label: "Menu — Nasi Ayam Suwir (Upload)", folder: "menu" },
  { path: "/images/menu/Nasi_Kebuli.png", label: "Menu — Nasi Kebuli (Upload)", folder: "menu" },
  { path: "/images/menu/Nasi_Kuning.png", label: "Menu — Nasi Kuning (Upload)", folder: "menu" },
  { path: "/images/menu/Opor_Ayam.png", label: "Menu — Opor Ayam (Upload)", folder: "menu" },
  { path: "/images/menu/Pecel_Lele.png", label: "Menu — Pecel Lele (Upload)", folder: "menu" },
  { path: "/images/menu/Bolu_Kukus.png", label: "Menu — Bolu Kukus (Upload)", folder: "menu" },
  { path: "/images/menu/Brownies_Fudge.png", label: "Menu — Brownies Fudge (Upload)", folder: "menu" },
  { path: "/images/menu/Kroket_Ayam.png", label: "Menu — Kroket Ayam (Upload)", folder: "menu" },
  { path: "/images/menu/Lapis_Legit.png", label: "Menu — Lapis Legit (Upload)", folder: "menu" },
  { path: "/images/menu/Lemper Ayam.jpeg", label: "Menu — Lemper Ayam (Upload)", folder: "menu" },
  { path: "/images/menu/Nagasari.png", label: "Menu — Nagasari (Upload)", folder: "menu" },
  { path: "/images/menu/Onde_Onde.png", label: "Menu — Onde-Onde (Upload)", folder: "menu" },
  { path: "/images/menu/Pastel_Ayam.jpeg", label: "Menu — Pastel Ayam (Upload)", folder: "menu" },
  { path: "/images/menu/Risoles.png", label: "Menu — Risoles (Upload)", folder: "menu" },
  { path: "/images/menu/Soes_Vanilla.png", label: "Menu — Soes Vanilla (Upload)", folder: "menu" },
  { path: "/images/services/wedding-catering.jpg", label: "Layanan — Wedding Catering", folder: "services" },
  { path: "/images/services/corporate-catering.jpg", label: "Layanan — Corporate Catering", folder: "services" },
  { path: "/images/services/private-family.jpg", label: "Layanan — Private & Family", folder: "services" },
  { path: "/images/services/daily-catering.jpg", label: "Layanan — Daily Catering", folder: "services" },
  { path: "/images/packages/wedding-royal.jpg", label: "Paket — Wedding Royal", folder: "packages" },
  { path: "/images/packages/intimate-heritage.jpg", label: "Paket — Intimate Heritage", folder: "packages" },
  { path: "/images/packages/executive-corporate.jpg", label: "Paket — Executive Corporate", folder: "packages" },
  { path: "/images/packages/daily-signature.jpg", label: "Paket — Daily Signature", folder: "packages" },
  { path: "/images/gallery/banquet-setup.jpg", label: "Galeri — Banquet Setup", folder: "gallery" },
  { path: "/images/gallery/dessert-table.jpg", label: "Galeri — Dessert Table", folder: "gallery" },
  { path: "/images/gallery/liwet-feast.jpg", label: "Galeri — Nasi Liwet Feast", folder: "gallery" },
  { path: "/images/gallery/rendang-heritage.jpg", label: "Galeri — Rendang Heritage", folder: "gallery" },
  { path: "/images/gallery/salmon-course.jpg", label: "Galeri — Salmon Course", folder: "gallery" },
  { path: "/images/gallery/sate-plating.jpg", label: "Galeri — Sate Plating", folder: "gallery" },
  { path: "/images/about/culinary-craft.jpg", label: "About — Culinary Craft", folder: "about" },
  { path: FALLBACK_IMAGE_PATH, label: "Placeholder Editorial Default", folder: "placeholders" },
];

export function resolveSafeImagePath(imagePath?: string | null): string {
  if (!imagePath) return FALLBACK_IMAGE_PATH;
  const trimmed = imagePath.trim();
  if (!trimmed.startsWith("/images/")) {
    return FALLBACK_IMAGE_PATH;
  }
  if (trimmed.includes("..") || trimmed.includes("\\")) {
    return FALLBACK_IMAGE_PATH;
  }
  return trimmed;
}
