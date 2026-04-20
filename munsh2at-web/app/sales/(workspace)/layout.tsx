import { cookies } from "next/headers";
import { redirect } from "next/navigation";

import { SalesLogoutButton } from "@/components/sales/SalesLogoutButton";
import { SalesTopbar } from "@/components/sales/SalesTopbar";
import { SalesWorkspaceNav } from "@/components/sales/SalesWorkspaceNav";

export default async function ProtectedSalesLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const cookieStore = await cookies();
  const token = cookieStore.get("sales_workspace_token")?.value;

  if (!token) {
    redirect("/sales/login");
  }

  return (
    <main className="sales-workspace-shell py-8">
      <div className="shell space-y-6">
        <div className="flex justify-end print:hidden">
          <SalesLogoutButton />
        </div>
        <div className="print:hidden">
          <SalesTopbar />
        </div>
        <div className="grid gap-6 lg:grid-cols-[280px_minmax(0,1fr)]">
          <div className="print:hidden lg:sticky lg:top-28 lg:self-start">
            <SalesWorkspaceNav />
          </div>
          <div>{children}</div>
        </div>
      </div>
    </main>
  );
}
