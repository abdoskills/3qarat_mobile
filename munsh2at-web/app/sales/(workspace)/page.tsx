import type { Metadata } from "next";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";

import { DealTable } from "@/components/sales/DealTable";
import { getSalesDashboard } from "@/lib/api";

export const metadata: Metadata = {
  title: "لوحة المبيعات | منشآت العقارية",
  description: "مساحة المبيعات مع الصفقات والاستفسارات والنشاط.",
};

export const dynamic = "force-dynamic";
export const revalidate = 300;

const currency = new Intl.NumberFormat("en-EG", {
  style: "currency",
  currency: "EGP",
  maximumFractionDigits: 0,
});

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

export default async function SalesPage() {
  const cookieStore = await cookies();
  const token = cookieStore.get("sales_workspace_token")?.value ?? cookieStore.get("admin_workspace_token")?.value;
  let dashboard;

  try {
    dashboard = await getSalesDashboard(token);
  } catch (error) {
    if (error instanceof Error && /unauthorized|missing sales auth token/i.test(error.message)) {
      redirect("/sales/login");
    }

    throw error;
  }

  const summaryCards = [
    { label: "جديد", value: dashboard.summary.new_leads },
    { label: "قيد المتابعة", value: dashboard.summary.in_progress_leads },
    { label: "تم البيع", value: dashboard.summary.sold_leads },
    { label: "مفقود", value: dashboard.summary.lost_leads },
  ];

  return (
    <div className="space-y-6">
      <section className="sales-sheet">
        <div className="grid gap-6 lg:grid-cols-[1.15fr_0.85fr]">
          <div>
            <p className="sales-kicker">لوحة المبيعات</p>
            <h2 className="mt-3 font-serif text-5xl font-semibold leading-tight text-neutral-900">نظرة عامة</h2>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            {summaryCards.map((card) => (
              <article key={card.label} className="rounded-[1.5rem] border border-[rgba(31,41,55,0.08)] bg-[rgba(248,246,240,0.95)] p-5">
                <p className="text-xs font-black uppercase tracking-[0.18em] text-neutral-500">{card.label}</p>
                <p className="mt-3 text-4xl font-semibold text-neutral-900">{card.value}</p>
              </article>
            ))}
          </div>
        </div>

        <div className="mt-6 grid gap-4 md:grid-cols-4">
          {[
            { label: "قيمة المبيعات", value: currency.format(dashboard.summary.sold_value) },
            { label: "العمولة", value: currency.format(dashboard.summary.commission_value) },
            { label: "نسبة التحويل", value: `${dashboard.summary.conversion_rate}%` },
            { label: "متوسط الصفقة", value: currency.format(dashboard.summary.average_ticket) },
          ].map((card) => (
            <article key={card.label} className="rounded-[1.4rem] border border-[rgba(31,41,55,0.08)] bg-white p-4">
              <p className="text-xs font-black uppercase tracking-[0.18em] text-neutral-500">{card.label}</p>
              <p className="mt-3 text-2xl font-semibold text-neutral-900">{card.value}</p>
            </article>
          ))}
        </div>
      </section>

      <div className="grid gap-6">
        <section className="sales-sheet">
          <div className="flex items-center justify-between gap-4">
            <div>
              <p className="sales-kicker">أحدث الإغلاقات</p>
              <h2 className="font-serif text-3xl font-semibold text-neutral-900">آخر الصفقات الناجحة</h2>
            </div>
            <div className="rounded-full border border-[rgba(31,41,55,0.08)] bg-[rgba(248,246,240,0.92)] px-4 py-2 text-sm font-semibold text-neutral-500">
              {dashboard.recent_sales.length} عملية إغلاق
            </div>
          </div>

          <div className="mt-6 space-y-3">
            {dashboard.recent_sales.map((sale) => (
              <article key={sale.id} className="rounded-[1.4rem] border border-[rgba(31,41,55,0.08)] bg-white p-4">
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <p className="text-sm font-semibold text-neutral-900">{sale.client_name}</p>
                    <p className="mt-1 text-sm text-neutral-500">{sale.property_title ?? "العقار غير محدد"}</p>
                  </div>
                  <span className="rounded-full bg-[rgba(248,246,240,0.92)] px-3 py-1 text-xs font-black uppercase tracking-[0.16em] text-neutral-500">
                    تم البيع
                  </span>
                </div>
                <div className="mt-4 grid gap-3 sm:grid-cols-3 text-sm">
                  <div>
                    <p className="text-neutral-500">القيمة</p>
                    <p className="mt-1 font-semibold text-neutral-900">{currency.format(sale.sale_amount)}</p>
                  </div>
                  <div>
                    <p className="text-neutral-500">العمولة</p>
                    <p className="mt-1 font-semibold text-neutral-900">{currency.format(sale.commission_value)}</p>
                  </div>
                  <div>
                    <p className="text-neutral-500">الإغلاق</p>
                    <p className="mt-1 font-semibold text-neutral-900">{formatDate(sale.closed_at)}</p>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </section>
      </div>

      <DealTable deals={dashboard.grouped_deals.new} title="الصفقات الجديدة" emptyLabel="لا توجد صفقات جديدة حاليًا." />
      <DealTable deals={dashboard.grouped_deals.in_progress} title="الصفقات قيد المتابعة" emptyLabel="لا توجد صفقات نشطة حاليًا." />
      <DealTable deals={dashboard.grouped_deals.sold} title="الصفقات المباعة" emptyLabel="لا توجد صفقات مباعة حتى الآن." />
      <DealTable deals={dashboard.grouped_deals.lost} title="الصفقات المفقودة" emptyLabel="لا توجد صفقات مفقودة حاليًا." />

      <div className="grid gap-6 xl:grid-cols-[1.05fr_0.95fr]">
        <section className="sales-sheet">
          <div className="flex items-center justify-between gap-4">
            <div>
              <p className="sales-kicker">العملاء المهتمون</p>
              <h2 className="font-serif text-3xl font-semibold text-neutral-900">قائمة الاستفسارات</h2>
            </div>
            <div className="rounded-full border border-[rgba(31,41,55,0.08)] bg-[rgba(248,246,240,0.92)] px-4 py-2 text-sm font-semibold text-neutral-500">
              {dashboard.inquiries.length} استفسار
            </div>
          </div>

          <div className="mt-6 overflow-hidden rounded-[1.5rem] border border-[rgba(31,41,55,0.08)]">
            <div className="grid grid-cols-[1.1fr_1fr_0.9fr_0.8fr] gap-4 bg-[rgba(248,246,240,0.95)] px-4 py-3 text-xs font-black uppercase tracking-[0.18em] text-neutral-500">
              <span>الاسم</span>
              <span>العقار</span>
              <span>الحالة</span>
              <span>تاريخ الإنشاء</span>
            </div>
            <div className="divide-y divide-[rgba(31,41,55,0.08)] bg-white">
              {dashboard.inquiries.map((lead) => (
                <div key={lead.id} className="grid grid-cols-[1.1fr_1fr_0.9fr_0.8fr] gap-4 px-4 py-4 text-sm">
                  <div>
                    <p className="font-semibold text-neutral-900">{lead.client_name}</p>
                    <p className="mt-1 text-xs text-neutral-500">{lead.client_phone}</p>
                  </div>
                  <p className="text-neutral-700">{lead.property_title ?? "لا يوجد عقار بعد"}</p>
                  <p className="capitalize text-neutral-700">{lead.status.replaceAll("_", " ")}</p>
                  <p className="text-neutral-500">{formatDate(lead.created_at)}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section className="sales-sheet">
          <div className="flex items-center justify-between gap-4">
            <div>
              <p className="sales-kicker">نشاط العقارات</p>
              <h2 className="font-serif text-3xl font-semibold text-neutral-900">فتح ومشاهدة واستفسارات</h2>
            </div>
            <div className="rounded-full border border-[rgba(31,41,55,0.08)] bg-[rgba(248,246,240,0.92)] px-4 py-2 text-sm font-semibold text-neutral-500">
              مباشر
            </div>
          </div>

          <div className="mt-6 space-y-3">
            {dashboard.property_activity.map((activity) => (
              <article key={activity.id} className="rounded-[1.4rem] border border-[rgba(31,41,55,0.08)] bg-white p-4">
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <p className="text-sm font-semibold text-neutral-900">{activity.property_title ?? "نشاط عقار"}</p>
                    <p className="mt-1 text-sm text-neutral-500">
                      {activity.visitor_name ?? "Guest"} {activity.visitor_phone ? `• ${activity.visitor_phone}` : ""}
                    </p>
                  </div>
                  <span className="rounded-full bg-[rgba(248,246,240,0.92)] px-3 py-1 text-xs font-black uppercase tracking-[0.16em] text-neutral-500">
                    {activity.event_type.replaceAll("_", " ")}
                  </span>
                </div>
                <p className="mt-3 text-sm text-neutral-500">{formatDate(activity.happened_at)}</p>
              </article>
            ))}
          </div>
        </section>
      </div>

      <section className="sales-sheet">
        <div className="flex items-center justify-between gap-4">
          <div>
            <p className="sales-kicker">العقارات</p>
            <h2 className="font-serif text-3xl font-semibold text-neutral-900">أحدث العقارات في مساحة العمل</h2>
          </div>
          <div className="rounded-full border border-[rgba(31,41,55,0.08)] bg-[rgba(248,246,240,0.92)] px-4 py-2 text-sm font-semibold text-neutral-500">
            {dashboard.properties.length} عقار
          </div>
        </div>

        <div className="mt-6 overflow-hidden rounded-[1.5rem] border border-[rgba(31,41,55,0.08)]">
          <div className="grid grid-cols-[1.1fr_0.9fr_0.9fr_0.8fr_0.8fr] gap-4 bg-[rgba(248,246,240,0.95)] px-4 py-3 text-xs font-black uppercase tracking-[0.18em] text-neutral-500">
            <span>العقار</span>
            <span>الموقع</span>
            <span>السعر</span>
            <span>الحالة</span>
            <span>تاريخ الإضافة</span>
          </div>
          <div className="divide-y divide-[rgba(31,41,55,0.08)] bg-white">
            {dashboard.properties.map((property) => (
              <div key={property.id} className="grid grid-cols-[1.1fr_0.9fr_0.9fr_0.8fr_0.8fr] gap-4 px-4 py-4 text-sm">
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
    </div>
  );
}
