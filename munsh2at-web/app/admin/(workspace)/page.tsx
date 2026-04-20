import type { Metadata } from "next";
import { cookies } from "next/headers";

import { getSalesDashboard } from "@/lib/api";

export const metadata: Metadata = {
  title: "Admin Dashboard | Munsh2at Estates",
  description: "Team-level dashboard for admin users.",
};

const currency = new Intl.NumberFormat("en-EG", {
  style: "currency",
  currency: "EGP",
  maximumFractionDigits: 0,
});

function formatDate(value: string | null) {
  if (!value) {
    return "Not tracked";
  }

  return new Intl.DateTimeFormat("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(new Date(value));
}

export default async function AdminPage() {
  const token = (await cookies()).get("admin_workspace_token")?.value;
  const dashboard = await getSalesDashboard(token);

  const summaryCards = [
    { label: "New Leads", value: dashboard.summary.new_leads },
    { label: "In Progress", value: dashboard.summary.in_progress_leads },
    { label: "Sold", value: dashboard.summary.sold_leads },
    { label: "Lost", value: dashboard.summary.lost_leads },
  ];

  return (
    <div className="space-y-6">
      <section className="sales-sheet">
        <div className="grid gap-6 lg:grid-cols-[1.1fr_0.9fr]">
          <div>
            <p className="sales-kicker">Admin Dashboard</p>
            <h2 className="mt-3 font-serif text-5xl font-semibold leading-tight text-neutral-900">Whole-team snapshot</h2>
            <p className="mt-4 max-w-2xl text-base leading-7 text-neutral-500">
              This view tracks totals across the sales team, while the Laravel panel on port 8000 stays dedicated to super admin operations.
            </p>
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
            { label: "Sold Value", value: currency.format(dashboard.summary.sold_value) },
            { label: "Commission", value: currency.format(dashboard.summary.commission_value) },
            { label: "Conversion", value: `${dashboard.summary.conversion_rate}%` },
            { label: "Available Properties", value: dashboard.summary.available_properties },
          ].map((card) => (
            <article key={card.label} className="rounded-[1.4rem] border border-[rgba(31,41,55,0.08)] bg-white p-4">
              <p className="text-xs font-black uppercase tracking-[0.18em] text-neutral-500">{card.label}</p>
              <p className="mt-3 text-2xl font-semibold text-neutral-900">{card.value}</p>
            </article>
          ))}
        </div>
      </section>

      <div className="grid gap-6 xl:grid-cols-[1.05fr_0.95fr]">
        <section className="sales-sheet">
          <div className="flex items-center justify-between gap-4">
            <div>
              <p className="sales-kicker">Recent Closings</p>
              <h2 className="font-serif text-3xl font-semibold text-neutral-900">Latest wins</h2>
            </div>
            <div className="rounded-full border border-[rgba(31,41,55,0.08)] bg-[rgba(248,246,240,0.92)] px-4 py-2 text-sm font-semibold text-neutral-500">
              {dashboard.recent_sales.length} closings
            </div>
          </div>

          <div className="mt-6 space-y-3">
            {dashboard.recent_sales.map((sale) => (
              <article key={sale.id} className="rounded-[1.4rem] border border-[rgba(31,41,55,0.08)] bg-white p-4">
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <p className="text-sm font-semibold text-neutral-900">{sale.client_name}</p>
                    <p className="mt-1 text-sm text-neutral-500">{sale.property_title ?? "Property not set"}</p>
                  </div>
                  <span className="rounded-full bg-[rgba(248,246,240,0.92)] px-3 py-1 text-xs font-black uppercase tracking-[0.16em] text-neutral-500">
                    {sale.assigned_sales_name ?? "Team"}
                  </span>
                </div>
                <div className="mt-4 grid gap-3 sm:grid-cols-3 text-sm">
                  <div>
                    <p className="text-neutral-500">Value</p>
                    <p className="mt-1 font-semibold text-neutral-900">{currency.format(sale.sale_amount)}</p>
                  </div>
                  <div>
                    <p className="text-neutral-500">Commission</p>
                    <p className="mt-1 font-semibold text-neutral-900">{currency.format(sale.commission_value)}</p>
                  </div>
                  <div>
                    <p className="text-neutral-500">Closed</p>
                    <p className="mt-1 font-semibold text-neutral-900">{formatDate(sale.closed_at)}</p>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </section>

        <section className="sales-sheet">
          <div className="flex items-center justify-between gap-4">
            <div>
              <p className="sales-kicker">Property Activity</p>
              <h2 className="font-serif text-3xl font-semibold text-neutral-900">Live interest</h2>
            </div>
            <div className="rounded-full border border-[rgba(31,41,55,0.08)] bg-[rgba(248,246,240,0.92)] px-4 py-2 text-sm font-semibold text-neutral-500">
              {dashboard.property_activity.length} events
            </div>
          </div>

          <div className="mt-6 space-y-3">
            {dashboard.property_activity.map((activity) => (
              <article key={activity.id} className="rounded-[1.4rem] border border-[rgba(31,41,55,0.08)] bg-white p-4">
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <p className="text-sm font-semibold text-neutral-900">{activity.property_title ?? "Property activity"}</p>
                    <p className="mt-1 text-sm text-neutral-500">
                      {activity.visitor_name ?? "Guest"} {activity.visitor_phone ? `| ${activity.visitor_phone}` : ""}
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
            <p className="sales-kicker">Inquiry Queue</p>
            <h2 className="font-serif text-3xl font-semibold text-neutral-900">Open team workload</h2>
          </div>
          <div className="rounded-full border border-[rgba(31,41,55,0.08)] bg-[rgba(248,246,240,0.92)] px-4 py-2 text-sm font-semibold text-neutral-500">
            {dashboard.inquiries.length} inquiries
          </div>
        </div>

        <div className="mt-6 overflow-hidden rounded-[1.5rem] border border-[rgba(31,41,55,0.08)]">
          <div className="grid grid-cols-[1.1fr_1fr_0.9fr_0.8fr] gap-4 bg-[rgba(248,246,240,0.95)] px-4 py-3 text-xs font-black uppercase tracking-[0.18em] text-neutral-500">
            <span>Client</span>
            <span>Property</span>
            <span>Sales</span>
            <span>Status</span>
          </div>
          <div className="divide-y divide-[rgba(31,41,55,0.08)] bg-white">
            {dashboard.inquiries.map((lead) => (
              <div key={lead.id} className="grid grid-cols-[1.1fr_1fr_0.9fr_0.8fr] gap-4 px-4 py-4 text-sm">
                <div>
                  <p className="font-semibold text-neutral-900">{lead.client_name}</p>
                  <p className="mt-1 text-xs text-neutral-500">{lead.client_phone}</p>
                </div>
                <p className="text-neutral-700">{lead.property_title ?? "No property yet"}</p>
                <p className="text-neutral-700">{lead.assigned_sales_name ?? "Unassigned"}</p>
                <p className="capitalize text-neutral-700">{lead.status.replaceAll("_", " ")}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="sales-sheet">
        <div className="flex items-center justify-between gap-4">
          <div>
            <p className="sales-kicker">Inventory</p>
            <h2 className="font-serif text-3xl font-semibold text-neutral-900">Latest properties</h2>
          </div>
          <div className="rounded-full border border-[rgba(31,41,55,0.08)] bg-[rgba(248,246,240,0.92)] px-4 py-2 text-sm font-semibold text-neutral-500">
            {dashboard.properties.length} properties
          </div>
        </div>

        <div className="mt-6 overflow-hidden rounded-[1.5rem] border border-[rgba(31,41,55,0.08)]">
          <div className="grid grid-cols-[1.1fr_0.9fr_0.9fr_0.8fr_0.8fr] gap-4 bg-[rgba(248,246,240,0.95)] px-4 py-3 text-xs font-black uppercase tracking-[0.18em] text-neutral-500">
            <span>Property</span>
            <span>Location</span>
            <span>Price</span>
            <span>Status</span>
            <span>Added</span>
          </div>
          <div className="divide-y divide-[rgba(31,41,55,0.08)] bg-white">
            {dashboard.properties.map((property) => (
              <div key={property.id} className="grid grid-cols-[1.1fr_0.9fr_0.9fr_0.8fr_0.8fr] gap-4 px-4 py-4 text-sm">
                <p className="font-semibold text-neutral-900">{property.title}</p>
                <p className="text-neutral-700">{property.location ?? "Location pending"}</p>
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
