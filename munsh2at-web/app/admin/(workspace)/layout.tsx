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
    <main className="sales-workspace-shell min-h-screen py-3 sm:py-4" dir="rtl">
      <div className="workspace-root mx-auto grid w-full max-w-none gap-4 px-3 sm:px-4 lg:grid-cols-[280px_minmax(0,1fr)] lg:gap-5 xl:px-6 2xl:px-8">
        <div className="workspace-sidebar-shell print:hidden lg:sticky lg:top-4 lg:self-start">
          <WorkspaceSidebar role="admin" />
        </div>
        <div className="min-w-0">{children}</div>
      </div>
    </main>
  );
}
