import { cookies } from "next/headers";
import { redirect } from "next/navigation";

import { AdminLogoutButton } from "@/components/admin/AdminLogoutButton";
import { AdminTopbar } from "@/components/admin/AdminTopbar";
import { AdminWorkspaceNav } from "@/components/admin/AdminWorkspaceNav";

export default async function ProtectedAdminLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const cookieStore = await cookies();
  const token = cookieStore.get("admin_workspace_token")?.value;

  if (!token) {
    redirect("/admin/login");
  }

  return (
    <main className="sales-workspace-shell py-8">
      <div className="shell space-y-6">
        <div className="flex justify-end">
          <AdminLogoutButton />
        </div>
        <AdminTopbar />
        <div className="grid gap-6 lg:grid-cols-[280px_minmax(0,1fr)]">
          <div className="lg:sticky lg:top-28 lg:self-start">
            <AdminWorkspaceNav />
          </div>
          <div>{children}</div>
        </div>
      </div>
    </main>
  );
}
