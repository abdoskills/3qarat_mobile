import type { Metadata } from "next";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";

import { getSalesPropertiesList } from "@/lib/api";

export const metadata: Metadata = {
  title: "العقارات | منشآت العقارية",
  description: "قائمة العقارات داخل مساحة المبيعات.",
};

export const dynamic = "force-dynamic";

function formatDate(value: string | null) {
  if (!value) {
    return "غير متاح";
  }

  return new Intl.DateTimeFormat("ar-EG", {
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(new Date(value));
}

const currency = new Intl.NumberFormat("en-EG", {
  style: "currency",
  currency: "EGP",
  maximumFractionDigits: 0,
});

export default async function SalesPropertiesPage() {
  const cookieStore = await cookies();
  const token = cookieStore.get("sales_workspace_token")?.value ?? cookieStore.get("admin_workspace_token")?.value;
  let properties;

  try {
    properties = await getSalesPropertiesList(token);
  } catch (error) {
    if (error instanceof Error && /unauthorized|missing sales auth token/i.test(error.message)) {
      redirect("/sales/login");
    }

    throw error;
  }

  return (
    <section className="sales-sheet">
      <div className="flex items-center justify-between gap-4">
        <div>
          <p className="sales-kicker">قائمة العقارات</p>
          <h2 className="mt-3 font-serif text-4xl font-semibold text-neutral-900">مخزون فريق المبيعات</h2>
        </div>
        <div className="rounded-full border border-[rgba(31,41,55,0.08)] bg-[rgba(248,246,240,0.92)] px-4 py-2 text-sm font-semibold text-neutral-500">
          {properties.length} عقار
        </div>
      </div>

      <div className="mt-6 overflow-hidden rounded-[1.5rem] border border-[rgba(31,41,55,0.08)]">
        <div className="grid grid-cols-[1.1fr_1fr_0.9fr_0.8fr_0.8fr] gap-4 bg-[rgba(248,246,240,0.95)] px-4 py-3 text-xs font-black uppercase tracking-[0.18em] text-neutral-500">
          <span>العقار</span>
          <span>الموقع</span>
          <span>السعر</span>
          <span>الحالة</span>
          <span>تاريخ الإضافة</span>
        </div>
        <div className="divide-y divide-[rgba(31,41,55,0.08)] bg-white">
          {properties.map((property) => (
            <div key={property.id} className="grid grid-cols-[1.1fr_1fr_0.9fr_0.8fr_0.8fr] gap-4 px-4 py-4 text-sm">
              <p className="font-semibold text-neutral-900">{property.title}</p>
              <p className="text-neutral-700">{property.location ?? "الموقع غير محدد"}</p>
              <p className="text-neutral-700">{currency.format(property.price)}</p>
              <p className="capitalize text-neutral-700">{property.status.replaceAll("_", " ")}</p>
              <p className="text-neutral-500">{formatDate(property.created_at)}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
