import type { ReactNode } from "react";
import type { BusinessSettings } from "@/lib/types";
import { SiteHeader } from "./SiteHeader";
import { SiteFooter } from "./SiteFooter";
import { FloatingWhatsApp } from "./FloatingWhatsApp";

interface PublicShellProps {
  settings: BusinessSettings;
  children: ReactNode;
}

export function PublicShell({ settings, children }: PublicShellProps) {
  return (
    <div className="flex min-h-screen flex-col bg-[#F6F1E9] text-[#32251F]">
      <SiteHeader settings={settings} />
      <main className="flex-1">{children}</main>
      <SiteFooter settings={settings} />
      <FloatingWhatsApp
        brandName={settings.brandName}
        whatsappNumber={settings.whatsappNumber}
      />
    </div>
  );
}
