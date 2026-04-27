import { cookies } from "next/headers";
import { redirect } from "next/navigation";

import { WorkspaceSidebar } from "@/components/workspace/WorkspaceSidebar";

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
    <main className="sales-workspace-shell min-h-screen py-4" dir="rtl">
      <div className="shell grid gap-5 lg:grid-cols-[280px_minmax(0,1fr)]">
        <div className="print:hidden lg:sticky lg:top-4 lg:self-start">
          <WorkspaceSidebar role="admin" />
        </div>
        <div className="min-w-0">{children}</div>
      </div>
    </main>
  );
}
