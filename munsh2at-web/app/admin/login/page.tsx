import type { Metadata } from "next";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";

import { AdminLoginForm } from "@/components/admin/AdminLoginForm";

export const metadata: Metadata = {
  title: "دخول الإدارة | منشآت العقارية",
  description: "تسجيل دخول لوحة الإدارة.",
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
          <p className="sales-kicker">دخول الإدارة</p>
          <h1 className="mt-3 font-serif text-5xl font-semibold text-neutral-900">الدخول إلى لوحة الإدارة</h1>
          <p className="mt-4 text-base leading-7 text-neutral-500">
            تتابع الإدارة أداء الفريق من هنا، بينما يستمر المشرف الأعلى إلى لوحة النظام الخلفية على المنفذ 8000.
          </p>

          <div className="mt-8">
            <AdminLoginForm />
          </div>
        </div>
      </section>
    </main>
  );
}
