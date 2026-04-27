import type { Metadata } from "next";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";

import { ClientLoginForm } from "@/components/account/ClientLoginForm";

export const metadata: Metadata = {
  title: "دخول العميل | منشآت العقارية",
  description: "تسجيل دخول العملاء لمتابعة سجل الصفقات.",
};

export default async function ClientLoginPage() {
  const token = (await cookies()).get("client_account_token")?.value;

  if (token) {
    redirect("/account/profile");
  }

  return (
    <main className="shell py-12">
      <section className="mx-auto max-w-xl sales-sheet">
        <p className="sales-kicker">حساب العميل</p>
        <h1 className="mt-3 text-4xl font-semibold text-neutral-900">تسجيل الدخول</h1>
        <p className="mt-3 text-sm leading-7 text-neutral-500">
          ادخل إلى حسابك لمتابعة الصفقات والاستفسارات المرتبطة برقم هاتفك.
        </p>

        <div className="mt-8">
          <ClientLoginForm />
        </div>
      </section>
    </main>
  );
}
