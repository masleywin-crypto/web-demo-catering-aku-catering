"use client";

import { useState, type ReactNode } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  ExternalLink,
  FileText,
  Inbox,
  LayoutDashboard,
  LogOut,
  Menu,
  Package,
  Settings,
  UtensilsCrossed,
  X,
} from "lucide-react";
import { cn } from "@/lib/utils";

interface AdminShellProps {
  brandName: string;
  userEmail: string;
  authMode: "demo" | "supabase";
  backendMode: "local" | "sheets";
  children: ReactNode;
}

const ADMIN_NAV = [
  { href: "/admin", label: "Ringkasan", icon: LayoutDashboard, exact: true },
  { href: "/admin/inquiries", label: "Inquiry Masuk", icon: Inbox },
  { href: "/admin/menu", label: "Menu & Kategori", icon: UtensilsCrossed },
  { href: "/admin/packages", label: "Paket Catering", icon: Package },
  { href: "/admin/content", label: "Galeri, FAQ & Area", icon: FileText },
  { href: "/admin/settings", label: "Pengaturan Bisnis", icon: Settings },
];

export function AdminShell({
  brandName,
  userEmail,
  authMode,
  backendMode,
  children,
}: AdminShellProps) {
  const pathname = usePathname();
  const router = useRouter();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);

  const handleLogout = async () => {
    setLoggingOut(true);
    try {
      await fetch("/api/auth/logout", { method: "POST" });
      router.push("/admin/login");
      router.refresh();
    } finally {
      setLoggingOut(false);
    }
  };

  const navContent = (
    <div className="flex h-full flex-col bg-[#242321] text-[#EFE7DC]">
      <div className="border-b border-[#3A3531] px-5 py-6">
        <p className="text-[10px] font-semibold uppercase tracking-[0.22em] text-[#C4A477]">
          ADMIN DASHBOARD
        </p>
        <p className="mt-1 font-editorial text-2xl font-medium text-[#F6F1E9]">
          {brandName}
        </p>
        <p className="mt-2 text-[11px] text-[#B5A99B]">
          Auth: <span className="text-[#C4A477]">{authMode}</span> · Data:{" "}
          <span className="text-[#C4A477]">{backendMode}</span>
        </p>
      </div>

      <nav aria-label="Navigasi admin" className="flex-1 space-y-1 p-3">
        {ADMIN_NAV.map((item) => {
          const Icon = item.icon;
          const active = item.exact
            ? pathname === item.href
            : pathname === item.href || pathname?.startsWith(`${item.href}/`);
          return (
            <Link
              key={item.href}
              href={item.href}
              onClick={() => setSidebarOpen(false)}
              className={cn(
                "flex items-center gap-3 px-3.5 py-2.5 text-sm transition-colors",
                active
                  ? "border-l-2 border-[#C4A477] bg-[#32251F] font-medium text-[#F6F1E9]"
                  : "text-[#CFC4B4] hover:bg-[#2F2B28] hover:text-[#F6F1E9]"
              )}
            >
              <Icon className="h-4 w-4 shrink-0 text-[#C4A477]" />
              {item.label}
            </Link>
          );
        })}
      </nav>

      <div className="space-y-2 border-t border-[#3A3531] p-4">
        <p className="truncate text-xs text-[#B5A99B]">{userEmail}</p>
        <Link
          href="/"
          className="flex w-full items-center gap-2 border border-[#453F3A] px-3 py-2 text-xs text-[#EFE7DC] hover:border-[#C4A477]"
        >
          <ExternalLink className="h-3.5 w-3.5 text-[#C4A477]" />
          Lihat Website Publik
        </Link>
        <button
          type="button"
          onClick={handleLogout}
          disabled={loggingOut}
          className="flex w-full items-center gap-2 border border-[#453F3A] px-3 py-2 text-xs text-[#E3B7B2] hover:border-[#C98E88]"
        >
          <LogOut className="h-3.5 w-3.5" />
          {loggingOut ? "Keluar..." : "Keluar"}
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-[#F6F1E9] text-[#32251F] lg:grid lg:grid-cols-[260px_1fr]">
      <aside className="hidden lg:sticky lg:top-0 lg:block lg:h-screen">{navContent}</aside>

      <div className="sticky top-0 z-30 flex items-center justify-between border-b border-[#DFD4C5] bg-[#242321] px-4 py-3 text-[#F6F1E9] lg:hidden">
        <div>
          <p className="text-[10px] uppercase tracking-[0.18em] text-[#C4A477]">Admin</p>
          <p className="font-editorial text-lg">{brandName}</p>
        </div>
        <button
          type="button"
          onClick={() => setSidebarOpen((v) => !v)}
          aria-label="Toggle menu admin"
          className="flex h-9 w-9 items-center justify-center border border-[#4A433D]"
        >
          {sidebarOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
        </button>
      </div>

      {sidebarOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/50 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        >
          <div className="h-full w-64" onClick={(e) => e.stopPropagation()}>
            {navContent}
          </div>
        </div>
      )}

      <main className="min-w-0 p-4 sm:p-6 lg:p-10">{children}</main>
    </div>
  );
}
