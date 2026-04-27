import type { Metadata } from "next";
import { cookies } from "next/headers";
import Link from "next/link";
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
  maximumFractionDigits: 0,
});

function formatCurrency(value: number) {
  return `${currency.format(value)} جنيه`;
}

const ACTIVITY_PAGE_SIZE = 4;

const statusLabels: Record<string, string> = {
  new: "جديد",
  in_progress: "قيد المتابعة",
  sold: "تم البيع",
  lost: "مفقود",
  available: "متاح",
  sold_out: "مباع",
};

const activityLabels: Record<string, string> = {
  property_viewed: "مشاهدة عقار",
  inquiry_opened: "فتح الاستفسار",
  inquiry_submitted: "إرسال استفسار",
  property_link_visited: "زيارة رابط العقار",
};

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

type SalesPageProps = {
  searchParams?: Promise<{
    activityPage?: string | string[];
  }>;
};

export default async function SalesPage({ searchParams }: SalesPageProps) {
  const cookieStore = await cookies();
  const token = cookieStore.get("sales_workspace_token")?.value ?? cookieStore.get("admin_workspace_token")?.value;
  const resolvedSearchParams = await searchParams;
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
  const activityPageParam = Array.isArray(resolvedSearchParams?.activityPage)
    ? resolvedSearchParams?.activityPage[0]
    : resolvedSearchParams?.activityPage;
  const requestedActivityPage = Number.parseInt(activityPageParam ?? "1", 10);
  const totalActivityItems = dashboard.property_activity.length;
  const totalActivityPages = Math.max(1, Math.ceil(totalActivityItems / ACTIVITY_PAGE_SIZE));
  const currentActivityPage = Number.isFinite(requestedActivityPage)
    ? Math.min(Math.max(requestedActivityPage, 1), totalActivityPages)
    : 1;
  const activityStartIndex = (currentActivityPage - 1) * ACTIVITY_PAGE_SIZE;
  const visibleActivity = dashboard.property_activity.slice(activityStartIndex, activityStartIndex + ACTIVITY_PAGE_SIZE);
  const previousActivityPage = Math.max(currentActivityPage - 1, 1);
  const nextActivityPage = Math.min(currentActivityPage + 1, totalActivityPages);

  return (
    <div className="space-y-6">
      <section className="sales-sheet">
        <div className="grid gap-6 lg:grid-cols-[1.15fr_0.85fr]">
          <div>
            <p className="sales-kicker">لوحة المبيعات</p>
            <h2 className="mt-3 font-serif text-4xl font-semibold leading-tight text-neutral-900 sm:text-5xl">نظرة عامة</h2>
          </div>

          <div className="workspace-summary-grid grid gap-4 sm:grid-cols-2">
            {summaryCards.map((card) => (
              <article key={card.label} className="rounded-[1.5rem] border border-[rgba(31,41,55,0.08)] bg-[rgba(248,246,240,0.95)] p-5">
                <p className="text-xs font-black uppercase tracking-[0.18em] text-neutral-500">{card.label}</p>
                <p className="mt-3 text-4xl font-semibold text-neutral-900">{card.value}</p>
              </article>
            ))}
          </div>
        </div>

        <div className="workspace-metrics-grid mt-6 grid gap-4 md:grid-cols-4">
          {[
            { label: "قيمة المبيعات", value: formatCurrency(dashboard.summary.sold_value) },
            { label: "العمولة", value: formatCurrency(dashboard.summary.commission_value) },
            { label: "نسبة التحويل", value: `${dashboard.summary.conversion_rate}%` },
            { label: "متوسط الصفقة", value: formatCurrency(dashboard.summary.average_ticket) },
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
              <h2 className="font-serif text-2xl font-semibold text-neutral-900 sm:text-3xl">آخر الصفقات الناجحة</h2>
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
                    <p className="mt-1 font-semibold text-neutral-900">{formatCurrency(sale.sale_amount)}</p>
                  </div>
                  <div>
                    <p className="text-neutral-500">العمولة</p>
                    <p className="mt-1 font-semibold text-neutral-900">{formatCurrency(sale.commission_value)}</p>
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
              <h2 className="font-serif text-2xl font-semibold text-neutral-900 sm:text-3xl">قائمة الاستفسارات</h2>
            </div>
            <div className="rounded-full border border-[rgba(31,41,55,0.08)] bg-[rgba(248,246,240,0.92)] px-4 py-2 text-sm font-semibold text-neutral-500">
              {dashboard.inquiries.length} استفسار
            </div>
          </div>

          <div className="mt-6 overflow-x-auto rounded-[1.25rem] border border-[rgba(31,41,55,0.08)] sm:rounded-[1.5rem]">
            <div className="grid min-w-[660px] grid-cols-[1.1fr_1fr_0.9fr_0.8fr] gap-4 bg-[rgba(248,246,240,0.95)] px-4 py-3 text-xs font-black uppercase tracking-[0.18em] text-neutral-500">
              <span>الاسم</span>
              <span>العقار</span>
              <span>الحالة</span>
              <span>تاريخ الإنشاء</span>
            </div>
            <div className="divide-y divide-[rgba(31,41,55,0.08)] bg-white">
              {dashboard.inquiries.map((lead) => (
                <div key={lead.id} className="grid min-w-[660px] grid-cols-[1.1fr_1fr_0.9fr_0.8fr] gap-4 px-4 py-4 text-sm">
                  <div>
                    <p className="font-semibold text-neutral-900">{lead.client_name}</p>
                    <p className="mt-1 text-xs text-neutral-500">{lead.client_phone}</p>
                  </div>
                  <p className="text-neutral-700">{lead.property_title ?? "لا يوجد عقار بعد"}</p>
                  <p className="text-neutral-700">{statusLabels[lead.status] ?? lead.status}</p>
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
              <h2 className="font-serif text-2xl font-semibold text-neutral-900 sm:text-3xl">فتح ومشاهدة واستفسارات</h2>
            </div>
            <div className="rounded-full border border-[rgba(31,41,55,0.08)] bg-[rgba(248,246,240,0.92)] px-4 py-2 text-sm font-semibold text-neutral-500">
              مباشر
            </div>
          </div>

          <div className="mt-6 space-y-3">
            {visibleActivity.map((activity) => (
              <article key={activity.id} className="rounded-[1.4rem] border border-[rgba(31,41,55,0.08)] bg-white p-4">
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <p className="text-sm font-semibold text-neutral-900">{activity.property_title ?? "نشاط عقار"}</p>
                    <p className="mt-1 text-sm text-neutral-500">
                      {activity.visitor_name ?? "زائر"} {activity.visitor_phone ? `• ${activity.visitor_phone}` : ""}
                    </p>
                  </div>
                  <span className="rounded-full bg-[rgba(248,246,240,0.92)] px-3 py-1 text-xs font-black uppercase tracking-[0.16em] text-neutral-500">
                    {activityLabels[activity.event_type] ?? activity.event_type}
                  </span>
                </div>
                <p className="mt-3 text-sm text-neutral-500">{formatDate(activity.happened_at)}</p>
              </article>
            ))}
          </div>

          <div className="mt-5 flex flex-col gap-3 border-t border-[rgba(31,41,55,0.08)] pt-5 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-sm font-semibold text-neutral-500">
              الصفحة {currentActivityPage} من {totalActivityPages} - عرض {visibleActivity.length} من {totalActivityItems}
            </p>

            <div className="flex flex-wrap gap-2">
              <Link
                href={`/sales?activityPage=${previousActivityPage}`}
                aria-disabled={currentActivityPage === 1}
                className={`sales-pill-link ${currentActivityPage === 1 ? "pointer-events-none opacity-45" : ""}`}
              >
                السابق
              </Link>
              <Link
                href={`/sales?activityPage=${nextActivityPage}`}
                aria-disabled={currentActivityPage === totalActivityPages}
                className={`sales-pill-link ${currentActivityPage === totalActivityPages ? "pointer-events-none opacity-45" : ""}`}
              >
                التالي
              </Link>
              <Link href="/sales/activity" prefetch className="sales-pill-link">
                عرض الكل
              </Link>
            </div>
          </div>
        </section>
      </div>

      <section className="sales-sheet">
        <div className="flex items-center justify-between gap-4">
          <div>
            <p className="sales-kicker">العقارات</p>
            <h2 className="font-serif text-2xl font-semibold text-neutral-900 sm:text-3xl">أحدث العقارات في مساحة العمل</h2>
          </div>
          <div className="rounded-full border border-[rgba(31,41,55,0.08)] bg-[rgba(248,246,240,0.92)] px-4 py-2 text-sm font-semibold text-neutral-500">
            {dashboard.properties.length} عقار
          </div>
        </div>

        <div className="mt-6 overflow-x-auto rounded-[1.25rem] border border-[rgba(31,41,55,0.08)] sm:rounded-[1.5rem]">
          <div className="grid min-w-[760px] grid-cols-[1.1fr_0.9fr_0.9fr_0.8fr_0.8fr] gap-4 bg-[rgba(248,246,240,0.95)] px-4 py-3 text-xs font-black uppercase tracking-[0.18em] text-neutral-500">
            <span>العقار</span>
            <span>الموقع</span>
            <span>السعر</span>
            <span>الحالة</span>
            <span>تاريخ الإضافة</span>
          </div>
          <div className="divide-y divide-[rgba(31,41,55,0.08)] bg-white">
            {dashboard.properties.map((property) => (
              <div key={property.id} className="grid min-w-[760px] grid-cols-[1.1fr_0.9fr_0.9fr_0.8fr_0.8fr] gap-4 px-4 py-4 text-sm">
                <p className="font-semibold text-neutral-900">{property.title}</p>
                <p className="text-neutral-700">{property.location ?? "الموقع غير محدد"}</p>
                <p className="text-neutral-700">{formatCurrency(property.price)}</p>
                <p className="text-neutral-700">{statusLabels[property.status] ?? property.status}</p>
                <p className="text-neutral-500">{formatDate(property.created_at)}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
