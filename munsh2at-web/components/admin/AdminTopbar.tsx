import Link from "next/link";

export function AdminTopbar() {
  return (
    <div className="rounded-[2rem] border border-[rgba(44,44,44,0.08)] bg-white px-5 py-4 shadow-[0_18px_45px_rgba(15,23,42,0.06)]">
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div>
          <p className="text-xs font-black uppercase tracking-[0.24em] text-neutral-500">منطقة الإدارة</p>
          <h1 className="mt-2 font-serif text-4xl font-semibold text-neutral-900">لوحة الإدارة</h1>
        </div>

        <div className="flex flex-wrap gap-3">
          <Link href="/admin" className="sales-pill-link">
            لوحة الإدارة
          </Link>
          <Link href="/admin/users" className="sales-pill-link">
            المستخدمون
          </Link>
          <Link href="/admin/properties" className="sales-pill-link">
            أدوات المبيعات
          </Link>
        </div>
      </div>
    </div>
  );
}
