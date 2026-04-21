import type { Metadata } from "next";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";

import { SalesLoginForm } from "@/components/sales/SalesLoginForm";

export const metadata: Metadata = {
  title: "دخول المبيعات | منشآت العقارية",
  description: "تسجيل دخول فريق المبيعات.",
};

export default async function SalesLoginPage() {
  const token = (await cookies()).get("sales_workspace_token")?.value;

  if (token) {
    redirect("/sales");
  }

  return (
    <main className="sales-workspace-shell py-10">
      <section className="shell">
        <div className="mx-auto max-w-xl sales-sheet">
          <p className="sales-kicker">دخول الموظفين</p>
          <h1 className="mt-3 font-serif text-5xl font-semibold text-neutral-900">الدخول إلى مساحة المبيعات</h1>
          <p className="mt-4 text-base leading-7 text-neutral-500">
            يسجل فريق المبيعات الدخول من هنا، بينما تستخدم الإدارة لوحة منفصلة ويستطيع الزوار التصفح بدون حساب.
          </p>

          <div className="mt-8">
            <SalesLoginForm />
          </div>
        </div>
      </section>
    </main>
  );
}
