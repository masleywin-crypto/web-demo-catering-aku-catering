import { redirect } from "next/navigation";
import { getAdminSessionFromRequest, getCurrentAuthModeLabel } from "@/lib/auth";
import { getActiveBackendName, getPublicCatalogData } from "@/lib/repositories";
import { AdminShell } from "@/components/admin/AdminShell";

export const dynamic = "force-dynamic";

export default async function AdminDashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await getAdminSessionFromRequest();
  if (!session) {
    redirect("/admin/login");
  }

  const { settings } = await getPublicCatalogData();

  return (
    <AdminShell
      brandName={settings.brandName}
      userEmail={session.email}
      authMode={getCurrentAuthModeLabel()}
      backendMode={getActiveBackendName()}
    >
      {children}
    </AdminShell>
  );
}
