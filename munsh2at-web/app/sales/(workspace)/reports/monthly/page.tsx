import type { Metadata } from "next";
import Link from "next/link";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";

import { SalesPrintButton } from "@/components/sales/SalesPrintButton";
import { getSalesMonthlySummary } from "@/lib/api";

export const metadata: Metadata = {
  title: "Monthly Sales Report | Munsh2at Estates",
  description: "Month-by-month sales summary ready to print or save as PDF.",
};

export const dynamic = "force-dynamic";

const currency = new Intl.NumberFormat("en-EG", {
  style: "currency",
  currency: "EGP",
  maximumFractionDigits: 0,
});

function formatDate(value: string | null) {
  if (!value) {
    return "Not set";
  }

  return new Intl.DateTimeFormat("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(new Date(value));
}

function formatMonthInput(value: Date) {
  return `${value.getFullYear()}-${String(value.getMonth() + 1).padStart(2, "0")}`;
}

export default async function MonthlySalesReportPage({
  searchParams,
}: {
  searchParams: Promise<{ month?: string }>;
}) {
  const params = await searchParams;
  const today = new Date();
  const month = typeof params.month === "string" && /^\d{4}-\d{2}$/.test(params.month)
    ? params.month
    : formatMonthInput(today);
  const cookieStore = await cookies();
  const token = cookieStore.get("sales_workspace_token")?.value ?? cookieStore.get("admin_workspace_token")?.value;
  let report;

  try {
    report = await getSalesMonthlySummary(token, month);
  } catch (error) {
    if (error instanceof Error && /unauthorized|missing sales auth token/i.test(error.message)) {
      redirect("/sales/login");
    }

    throw error;
  }

  return (
    <div className="space-y-6">
      <section className="sales-sheet">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
          <div>
            <p className="sales-kicker">Monthly Report</p>
            <h2 className="mt-3 font-serif text-4xl font-semibold text-neutral-900">{report.period.label}</h2>
            <p className="mt-3 text-sm text-neutral-500">Generated {formatDate(report.period.generated_at)}</p>
          </div>

          <div className="flex flex-wrap items-center gap-3 print:hidden">
            <form action="/sales/reports/monthly" className="flex items-center gap-3">
              <input
                type="month"
                name="month"
                defaultValue={report.period.month}
                className="rounded-full border border-[rgba(31,41,55,0.08)] bg-[rgba(248,246,240,0.92)] px-4 py-3 text-sm font-semibold text-neutral-700"
              />
              <button type="submit" className="sales-pill-link">
                Load Month
              </button>
            </form>
            <SalesPrintButton />
          </div>
        </div>

        <div className="mt-6 grid gap-4 md:grid-cols-4">
          {[
            { label: "New Inquiries", value: report.summary.new_inquiries },
            { label: "Moved In Progress", value: report.summary.moved_in_progress },
            { label: "Sold Deals", value: report.summary.sold_count },
            { label: "Lost Deals", value: report.summary.lost_count },
          ].map((card) => (
            <article key={card.label} className="rounded-[1.4rem] border border-[rgba(31,41,55,0.08)] bg-white p-4">
              <p className="text-xs font-black uppercase tracking-[0.18em] text-neutral-500">{card.label}</p>
              <p className="mt-3 text-3xl font-semibold text-neutral-900">{card.value}</p>
            </article>
          ))}
        </div>

        <div className="mt-4 grid gap-4 md:grid-cols-4">
          {[
            { label: "Sold Value", value: currency.format(report.summary.sold_value) },
            { label: "Apartments Added", value: report.summary.apartments_added },
            { label: "Property Visits", value: report.summary.property_views },
            { label: "Inquiry Submits", value: report.summary.inquiry_submissions },
          ].map((card) => (
            <article key={card.label} className="rounded-[1.4rem] border border-[rgba(31,41,55,0.08)] bg-[rgba(248,246,240,0.95)] p-4">
              <p className="text-xs font-black uppercase tracking-[0.18em] text-neutral-500">{card.label}</p>
              <p className="mt-3 text-2xl font-semibold text-neutral-900">{card.value}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="sales-sheet">
        <p className="sales-kicker">Summary</p>
        <h3 className="mt-3 font-serif text-3xl font-semibold text-neutral-900">What happened</h3>
        <div className="mt-6 grid gap-3 md:grid-cols-2">
          {report.highlights.map((highlight) => (
            <article key={highlight} className="rounded-[1.4rem] border border-[rgba(31,41,55,0.08)] bg-white p-4 text-sm font-medium text-neutral-700">
              {highlight}
            </article>
          ))}
        </div>
      </section>

      <div className="grid gap-6 xl:grid-cols-2">
        <section className="sales-sheet">
          <div className="flex items-center justify-between gap-4">
            <div>
              <p className="sales-kicker">Status Changes</p>
              <h3 className="font-serif text-3xl font-semibold text-neutral-900">Deal movements</h3>
            </div>
          </div>
          <div className="mt-6 space-y-3">
            {report.status_changes.length === 0 && <p className="text-sm text-neutral-500">No tracked deal movements in this month.</p>}
            {report.status_changes.map((item) => (
              <article key={item.id} className="rounded-[1.4rem] border border-[rgba(31,41,55,0.08)] bg-white p-4">
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <p className="text-sm font-semibold text-neutral-900">{item.client_name ?? "Unnamed client"}</p>
                    <p className="mt-1 text-sm text-neutral-500">{item.property_title ?? "No property linked"}</p>
                  </div>
                  <span className="rounded-full bg-[rgba(248,246,240,0.92)] px-3 py-1 text-xs font-black uppercase tracking-[0.16em] text-neutral-500">
                    {(item.from_status ?? "new").replaceAll("_", " ")} to {(item.to_status ?? "updated").replaceAll("_", " ")}
                  </span>
                </div>
                <p className="mt-3 text-sm text-neutral-500">
                  {item.actor_name ?? "System"} on {formatDate(item.changed_at)}
                </p>
              </article>
            ))}
          </div>
        </section>

        <section className="sales-sheet">
          <div className="flex items-center justify-between gap-4">
            <div>
              <p className="sales-kicker">Activity Mix</p>
              <h3 className="font-serif text-3xl font-semibold text-neutral-900">Visitor behavior</h3>
            </div>
          </div>
          <div className="mt-6 grid gap-4 sm:grid-cols-2">
            {[
              { label: "Property Opened", value: report.activity_breakdown.property_viewed },
              { label: "Link Visited", value: report.activity_breakdown.property_link_visited },
              { label: "Inquiry Opened", value: report.activity_breakdown.inquiry_opened },
              { label: "Inquiry Submitted", value: report.activity_breakdown.inquiry_submitted },
            ].map((item) => (
              <article key={item.label} className="rounded-[1.4rem] border border-[rgba(31,41,55,0.08)] bg-white p-4">
                <p className="text-xs font-black uppercase tracking-[0.18em] text-neutral-500">{item.label}</p>
                <p className="mt-3 text-3xl font-semibold text-neutral-900">{item.value}</p>
              </article>
            ))}
          </div>
        </section>
      </div>

      <div className="grid gap-6 xl:grid-cols-3">
        <section className="sales-sheet xl:col-span-1">
          <p className="sales-kicker">Closings</p>
          <h3 className="mt-3 font-serif text-3xl font-semibold text-neutral-900">Sold this month</h3>
          <div className="mt-6 space-y-3">
            {report.closings.length === 0 && <p className="text-sm text-neutral-500">No closings in this month.</p>}
            {report.closings.map((deal) => (
              <article key={deal.id} className="rounded-[1.4rem] border border-[rgba(31,41,55,0.08)] bg-white p-4">
                <p className="text-sm font-semibold text-neutral-900">{deal.client_name}</p>
                <p className="mt-1 text-sm text-neutral-500">{deal.property_title ?? "No property linked"}</p>
                <p className="mt-3 text-sm font-semibold text-neutral-900">{currency.format(deal.sale_amount)}</p>
                <p className="mt-1 text-xs text-neutral-500">{formatDate(deal.closed_at)}</p>
              </article>
            ))}
          </div>
        </section>

        <section className="sales-sheet xl:col-span-1">
          <p className="sales-kicker">Losses</p>
          <h3 className="mt-3 font-serif text-3xl font-semibold text-neutral-900">Lost this month</h3>
          <div className="mt-6 space-y-3">
            {report.losses.length === 0 && <p className="text-sm text-neutral-500">No losses in this month.</p>}
            {report.losses.map((deal) => (
              <article key={deal.id} className="rounded-[1.4rem] border border-[rgba(31,41,55,0.08)] bg-white p-4">
                <p className="text-sm font-semibold text-neutral-900">{deal.client_name}</p>
                <p className="mt-1 text-sm text-neutral-500">{deal.property_title ?? "No property linked"}</p>
                <p className="mt-3 text-xs text-neutral-500">{formatDate(deal.closed_at)}</p>
              </article>
            ))}
          </div>
        </section>

        <section className="sales-sheet xl:col-span-1">
          <p className="sales-kicker">Apartments</p>
          <h3 className="mt-3 font-serif text-3xl font-semibold text-neutral-900">Added this month</h3>
          <div className="mt-6 space-y-3">
            {report.properties_added.length === 0 && <p className="text-sm text-neutral-500">No apartments added in this month.</p>}
            {report.properties_added.map((property) => (
              <article key={property.id} className="rounded-[1.4rem] border border-[rgba(31,41,55,0.08)] bg-white p-4">
                <p className="text-sm font-semibold text-neutral-900">{property.title}</p>
                <p className="mt-1 text-sm text-neutral-500">{property.location ?? "Location pending"}</p>
                <p className="mt-3 text-sm font-semibold text-neutral-900">{currency.format(property.price)}</p>
                <p className="mt-1 text-xs text-neutral-500">{formatDate(property.created_at)}</p>
              </article>
            ))}
          </div>
        </section>
      </div>

      <section className="sales-sheet">
        <div className="flex items-center justify-between gap-4">
          <div>
            <p className="sales-kicker">New Deals</p>
            <h3 className="mt-3 font-serif text-3xl font-semibold text-neutral-900">Created this month</h3>
          </div>
          <Link href="/sales" className="sales-pill-link print:hidden">
            Back to Dashboard
          </Link>
        </div>

        <div className="mt-6 overflow-hidden rounded-[1.5rem] border border-[rgba(31,41,55,0.08)]">
          <div className="grid grid-cols-[1.2fr_1fr_0.8fr_0.8fr] gap-4 bg-[rgba(248,246,240,0.95)] px-4 py-3 text-xs font-black uppercase tracking-[0.18em] text-neutral-500">
            <span>Client</span>
            <span>Property</span>
            <span>Status</span>
            <span>Date</span>
          </div>
          <div className="divide-y divide-[rgba(31,41,55,0.08)] bg-white">
            {report.new_deals.length === 0 && <div className="px-4 py-6 text-sm text-neutral-500">No deals were created in this month.</div>}
            {report.new_deals.map((deal) => (
              <div key={deal.id} className="grid grid-cols-[1.2fr_1fr_0.8fr_0.8fr] gap-4 px-4 py-4 text-sm">
                <div>
                  <p className="font-semibold text-neutral-900">{deal.client_name}</p>
                  <p className="mt-1 text-xs text-neutral-500">{deal.client_phone}</p>
                </div>
                <p className="text-neutral-700">{deal.property_title ?? "No property linked"}</p>
                <p className="capitalize text-neutral-700">{deal.status.replaceAll("_", " ")}</p>
                <p className="text-neutral-500">{formatDate(deal.created_at)}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
