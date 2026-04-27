import type { Metadata } from "next";

import { SalesPropertyForm } from "@/components/sales/SalesPropertyForm";

export const metadata: Metadata = {
  title: "إضافة عقار | منشآت العقارية",
  description: "إضافة عقار جديد من لوحة الإدارة.",
};

export default function NewAdminApartmentPage() {
  return (
    <section className="sales-sheet">
      <p className="sales-kicker">إضافة عقار</p>
      <h2 className="mt-3 font-serif text-3xl font-semibold text-neutral-900 sm:text-4xl">نموذج عقار جديد</h2>
      <p className="mt-3 max-w-2xl text-base leading-7 text-neutral-500">
        أضف البيانات الأساسية للعقار، ثم تابع ظهوره ونشاطه من لوحة الإدارة.
      </p>

      <div className="mt-8">
        <SalesPropertyForm workspaceBase="/admin" />
      </div>
    </section>
  );
}
