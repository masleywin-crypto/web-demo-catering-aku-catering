import type { Metadata } from "next";
import { Cormorant_Garamond, DM_Sans } from "next/font/google";
import "./globals.css";
import { InquiryProvider } from "@/components/providers/InquiryProvider";
import { getPublicCatalogData } from "@/lib/repositories";

const cormorant = Cormorant_Garamond({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  style: ["normal", "italic"],
  variable: "--font-cormorant",
  display: "swap",
});

const dmSans = DM_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-dm-sans",
  display: "swap",
});

export async function generateMetadata(): Promise<Metadata> {
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";
  try {
    const { settings } = await getPublicCatalogData();
    return {
      metadataBase: new URL(siteUrl),
      title: {
        default: `${settings.brandName} — ${settings.editorialSubtitle}`,
        template: `%s | ${settings.brandName}`,
      },
      description: settings.heroSubheadline,
      openGraph: {
        title: `${settings.brandName} — ${settings.tagline}`,
        description: settings.heroSubheadline,
        type: "website",
        locale: "id_ID",
        images: [settings.heroImagePath],
      },
    };
  } catch {
    return {
      metadataBase: new URL(siteUrl),
      title: "Layanan Catering — The Art of Every Occasion",
      description: "Layanan catering untuk wedding, corporate, private event, dan daily catering.",
    };
  }
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="id" className={`${cormorant.variable} ${dmSans.variable}`}>
      <body className="min-h-screen bg-[#F6F1E9] text-[#32251F] antialiased">
        <InquiryProvider>{children}</InquiryProvider>
      </body>
    </html>
  );
}
