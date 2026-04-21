import type { Metadata } from "next";

import { SalesPropertyForm } from "@/components/sales/SalesPropertyForm";

export const metadata: Metadata = {
  title: "إضافة عقار | منشآت العقارية",
  description: "صفحة بسيطة لإضافة عقار جديد إلى مساحة المبيعات.",
};

export default function NewApartmentPage() {
  return (
    <section className="sales-sheet">
      <p className="sales-kicker">إضافة عقار</p>
      <h2 className="mt-3 font-serif text-4xl font-semibold text-neutral-900">نموذج عقار جديد</h2>
      <p className="mt-3 max-w-2xl text-base leading-7 text-neutral-500">
        أضف البيانات الأساسية للعقار أولًا، ثم يمكن متابعة كل شيء من لوحة المبيعات.
      </p>

      <div className="mt-8">
        <SalesPropertyForm />
      </div>
    </section>
  );
}
