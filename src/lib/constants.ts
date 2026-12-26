import type {
  InquiryStatus,
  MenuAvailability,
  PriceUnit,
  ServiceDefinition,
  ServiceTypeSlug,
} from "./types.ts";

export const PRICE_UNIT_LABELS: Record<PriceUnit, string> = {
  per_pax: "per pax",
  per_box: "per box",
  per_item: "per item",
  per_package: "per paket",
};

export const AVAILABILITY_LABELS: Record<MenuAvailability, string> = {
  available: "Tersedia",
  limited: "Slot Terbatas",
  seasonal: "Musiman",
  unavailable: "Sementara Kosong",
};

export const INQUIRY_STATUS_META: Record<
  InquiryStatus,
  { label: string; badgeClass: string; description: string }
> = {
  NEW: {
    label: "Baru",
    badgeClass: "bg-[#EFE7DC] text-[#32251F] border-[#C4A477]",
    description: "Inquiry baru masuk, menunggu peninjauan tim admin.",
  },
  CONTACTED: {
    label: "Dihubungi",
    badgeClass: "bg-[#E7EAE0] text-[#3E452F] border-[#85846D]",
    description: "Tim telah menghubungi calon pelanggan.",
  },
  DISCUSSING: {
    label: "Diskusi",
    badgeClass: "bg-[#F3E9D8] text-[#6B4A1E] border-[#C4A477]",
    description: "Menyesuaikan menu, jumlah tamu, dan kebutuhan acara.",
  },
  QUOTATION_SENT: {
    label: "Penawaran Terkirim",
    badgeClass: "bg-[#E3E7ED] text-[#283B52] border-[#96A7BA]",
    description: "Estimasi resmi telah dikirim untuk persetujuan.",
  },
  CONFIRMED: {
    label: "Dikonfirmasi",
    badgeClass: "bg-[#DCE8DE] text-[#1F4A2B] border-[#6A9E74]",
    description: "Jadwal dan pesanan telah disetujui admin.",
  },
  COMPLETED: {
    label: "Selesai",
    badgeClass: "bg-[#32251F] text-[#F6F1E9] border-[#32251F]",
    description: "Acara selesai dilaksanakan.",
  },
  CANCELLED: {
    label: "Dibatalkan",
    badgeClass: "bg-[#F1E1DF] text-[#7A2B26] border-[#C98E88]",
    description: "Inquiry dibatalkan atau tanggal tidak tersedia.",
  },
};

export const SERVICE_TYPE_LABELS: Record<ServiceTypeSlug, string> = {
  wedding: "Wedding Catering",
  corporate: "Corporate Catering",
  "private-family": "Private & Family Event",
  daily: "Daily Catering & Rice Box",
};

export const SERVICE_DEFINITIONS: ServiceDefinition[] = [
  {
    slug: "wedding",
    title: "Wedding Catering",
    shortTitle: "Wedding",
    eyebrow: "PERAYAAN SAKRAL",
    summary:
      "Sajian prasmanan dan gubukan berkelas untuk akad, resepsi, maupun intimate wedding dengan penataan editorial hangat.",
    description:
      "Kami membantu merancang pengalaman bersantap pernikahan yang selaras dengan nuansa acara — mulai dari pemilihan menu signature Nusantara dan fusion, penataan meja prasmanan berlapis linen hangat, hingga koordinasi tim pramusaji di lokasi.",
    formats: [
      "Prasmanan Utama (Buffet)",
      "Food Stall / Gubukan Signature",
      "Plated Intimate Dinner",
      "Dessert & Beverage Station",
    ],
    idealFor: [
      "Resepsi Ballroom & Outdoor Garden",
      "Akad Nikah & Lamaran",
      "Intimate Wedding 50–150 Tamu",
    ],
    minGuestNote: "Rekomendasi mulai 50 pax (dapat disesuaikan setelah konsultasi admin)",
    imagePath: "/images/services/wedding-catering.jpg",
    imageAlt: "Penataan meja prasmanan pernikahan bernuansa warm ivory dan champagne gold",
    galleryCategory: "Wedding",
  },
  {
    slug: "corporate",
    title: "Corporate Catering",
    shortTitle: "Corporate",
    eyebrow: "ACARA PROFESIONAL",
    summary:
      "Solusi konsumsi tepat waktu untuk rapat direksi, seminar, gathering kantor, hingga peluncuran produk.",
    description:
      "Dirancang untuk ketepatan waktu dan tampilan profesional. Pilih kombinasi bento box eksklusif, snack box artisan, coffee break hangat, atau sajian buffet makan siang untuk menjaga fokus dan kenyamanan tamu bisnis Anda.",
    formats: [
      "Executive Rice Box / Bento",
      "Artisan Snack Box & Coffee Break",
      "Buffet Lunch & Gala Dinner",
      "Corporate Hampers & Tumpeng Mini",
    ],
    idealFor: [
      "Rapat Direksi & Workshop",
      "Seminar, Konferensi & Townhall",
      "Peluncuran Produk & Client Gathering",
    ],
    minGuestNote: "Rekomendasi mulai 25 box atau 30 pax untuk format buffet",
    imagePath: "/images/services/corporate-catering.jpg",
    imageAlt: "Hidangan artisan snack box dan jamuan coffee break profesional untuk acara kantor",
    galleryCategory: "Corporate",
  },
  {
    slug: "private-family",
    title: "Private & Family Event",
    shortTitle: "Private & Family",
    eyebrow: "KEHANGATAN KELUARGA",
    summary:
      "Hidangan hangat bergaya rumahan premium untuk arisan, syukuran, ulang tahun, pengajian, dan jamuan vila.",
    description:
      "Setiap momen kebersamaan keluarga layak dinikmati tanpa repot di dapur. Kami menyajikan menu Nusantara autentik dalam porsi prasmanan elegan, nasi liwet komplit, atau meja makan bergaya family-style yang menggugah selera.",
    formats: [
      "Nasi Liwet & Family-Style Feast",
      "Prasmanan Rumah / Vila",
      "Tumpeng Syukuran & Mini Tumpeng",
      "Kue Tampah & Dessert Corner",
    ],
    idealFor: [
      "Syukuran, Pengajian & Aqiqah",
      "Arisan & Reuni Keluarga",
      "Ulang Tahun & Makan Malam Privat",
    ],
    minGuestNote: "Rekomendasi mulai 20–30 pax sesuai pilihan menu",
    imagePath: "/images/services/private-family.jpg",
    imageAlt: "Hidangan nasi liwet komplit hangat untuk jamuan keluarga dan acara privat",
    galleryCategory: "Private Event",
  },
  {
    slug: "daily",
    title: "Daily Catering & Rice Box",
    shortTitle: "Daily Catering",
    eyebrow: "SAJIAN HARIAN",
    summary:
      "Menu makan siang bergizi dan higienis untuk kebutuhan tim kantor, rumah tangga, maupun acara berulang.",
    description:
      "Dengan rotasi menu terencana agar tidak membosankan, layanan daily catering dan rice box kami mengutamakan kesegaran bahan, porsi seimbang, serta kemasan rapi siap santap yang dikirim tepat waktu.",
    formats: [
      "Bento Box Harian",
      "Langganan Makan Siang Kantor",
      "Rice Box Acara & Kegiatan Sosial",
      "Paket Menu Mingguan Terjadwal",
    ],
    idealFor: [
      "Makan Siang Tim Kantor",
      "Kegiatan Pelatihan Multi-Hari",
      "Kebutuhan Keluarga Harian",
    ],
    minGuestNote: "Pemesanan rice box mulai 15 box (konfirmasi jadwal melalui admin)",
    imagePath: "/images/services/daily-catering.jpg",
    imageAlt: "Bento box catering harian higienis disajikan di atas linen krem",
    galleryCategory: "Daily",
  },
];

export const PROCESS_STEPS = [
  {
    number: "01",
    title: "Pilih Layanan & Menu",
    description:
      "Jelajahi katalog menu atau bandingkan paket yang paling sesuai dengan jenis acara dan estimasi tamu Anda.",
  },
  {
    number: "02",
    title: "Susun Inquiry Builder",
    description:
      "Masukkan item pilihan, tentukan jumlah porsi, dan lengkapi detail tanggal serta lokasi acara.",
  },
  {
    number: "03",
    title: "Konfirmasi & Kurasi Admin",
    description:
      "Tim kami memeriksa ketersediaan jadwal, menyesuaikan detail teknis, dan mengirimkan penawaran resmi.",
  },
  {
    number: "04",
    title: "Sajian Tepat Waktu",
    description:
      "Hidangan disiapkan secara higienis, ditata dengan rapi di lokasi, dan siap menyempurnakan momen Anda.",
  },
];

export const INQUIRY_STATUS_ORDER: InquiryStatus[] = [
  "NEW",
  "CONTACTED",
  "DISCUSSING",
  "QUOTATION_SENT",
  "CONFIRMED",
  "COMPLETED",
  "CANCELLED",
];
