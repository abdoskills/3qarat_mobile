import Link from "next/link";

export function SalesTopbar() {
  return (
    <div className="rounded-[2rem] border border-[rgba(44,44,44,0.08)] bg-white px-5 py-4 shadow-[0_18px_45px_rgba(15,23,42,0.06)]">
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div>
          <p className="text-xs font-black tracking-[0.18em] text-neutral-500">منطقة المبيعات</p>
          <h1 className="mt-2 font-serif text-4xl font-semibold text-neutral-900">لوحات بسيطة وإجراءات واضحة</h1>
        </div>

        <div className="flex flex-wrap gap-3">
          <Link href="/sales" prefetch className="sales-pill-link">
            الرئيسية
          </Link>
          <Link href="/sales/apartments/new" prefetch className="sales-pill-link">
            إضافة عقار
          </Link>
          <Link href="/sales/properties" prefetch className="sales-pill-link">
            العقارات
          </Link>
          <Link href="/sales/activity" prefetch className="sales-pill-link">
            النشاط
          </Link>
          <Link href="/sales/reports/monthly" prefetch className="sales-pill-link">
            التقرير الشهري
          </Link>
        </div>
      </div>
    </div>
  );
}
