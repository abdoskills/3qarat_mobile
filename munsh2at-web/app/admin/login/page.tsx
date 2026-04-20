import type { Metadata } from "next";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";

import { AdminLoginForm } from "@/components/admin/AdminLoginForm";

export const metadata: Metadata = {
  title: "Admin Login | Munsh2at Estates",
  description: "Login for the admin dashboard.",
};

export default async function AdminLoginPage() {
  const token = (await cookies()).get("admin_workspace_token")?.value;

  if (token) {
    redirect("/admin");
  }

  return (
    <main className="sales-workspace-shell py-10">
      <section className="shell">
        <div className="mx-auto max-w-xl sales-sheet">
          <p className="sales-kicker">Admin Access</p>
          <h1 className="mt-3 font-serif text-5xl font-semibold text-neutral-900">Open the admin dashboard</h1>
          <p className="mt-4 text-base leading-7 text-neutral-500">
            Admin users review team performance here. Super admins continue into the backend panel on port 8000.
          </p>

          <div className="mt-8">
            <AdminLoginForm />
          </div>
        </div>
      </section>
    </main>
  );
}
