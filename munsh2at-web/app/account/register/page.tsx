import type { Metadata } from "next";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";

import { ClientRegisterForm } from "@/components/account/ClientRegisterForm";

export const metadata: Metadata = {
  title: "إنشاء حساب عميل | منشآت العقارية",
  description: "إنشاء حساب عميل لمتابعة سجل الصفقات.",
};

export default async function ClientRegisterPage() {
  const token = (await cookies()).get("client_account_token")?.value;

  if (token) {
    redirect("/account/profile");
  }

  return (
    <main className="shell py-12">
      <section className="mx-auto max-w-xl sales-sheet">
        <p className="sales-kicker">حساب جديد</p>
        <h1 className="mt-3 text-4xl font-semibold text-neutral-900">إنشاء حساب عميل</h1>
        <p className="mt-3 text-sm leading-7 text-neutral-500">
          استخدم نفس رقم الهاتف الذي ترسل به الاستفسارات حتى يظهر سجل صفقاتك في الملف الشخصي.
        </p>

        <div className="mt-8">
          <ClientRegisterForm />
        </div>
      </section>
    </main>
  );
}
