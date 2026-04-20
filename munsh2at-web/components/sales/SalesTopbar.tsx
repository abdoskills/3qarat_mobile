import Link from "next/link";

export function SalesTopbar() {
  return (
    <div className="rounded-[2rem] border border-[rgba(44,44,44,0.08)] bg-white px-5 py-4 shadow-[0_18px_45px_rgba(15,23,42,0.06)]">
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div>
          <p className="text-xs font-black uppercase tracking-[0.24em] text-neutral-500">Sales Area</p>
          <h1 className="mt-2 font-serif text-4xl font-semibold text-neutral-900">Simple sheets, clear actions</h1>
        </div>

        <div className="flex flex-wrap gap-3">
          <Link href="/sales" className="sales-pill-link">
            Dashboard
          </Link>
          <Link href="/sales/apartments/new" className="sales-pill-link">
            Add Apartment
          </Link>
          <Link href="/sales/properties" className="sales-pill-link">
            Apartments
          </Link>
          <Link href="/sales/activity" className="sales-pill-link">
            Activity
          </Link>
          <Link href="/sales/reports/monthly" className="sales-pill-link">
            Monthly Report
          </Link>
        </div>
      </div>
    </div>
  );
}
