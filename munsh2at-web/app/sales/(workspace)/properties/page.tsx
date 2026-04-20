import type { Metadata } from "next";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";

import { getSalesDashboard } from "@/lib/api";

export const metadata: Metadata = {
  title: "Apartments | Munsh2at Estates",
  description: "Sales inventory sheet inside the workspace.",
};

export const dynamic = "force-dynamic";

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

const currency = new Intl.NumberFormat("en-EG", {
  style: "currency",
  currency: "EGP",
  maximumFractionDigits: 0,
});

export default async function SalesPropertiesPage() {
  const token = (await cookies()).get("sales_workspace_token")?.value;
  let dashboard;

  try {
    dashboard = await getSalesDashboard(token);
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
          <p className="sales-kicker">Apartments Sheet</p>
          <h2 className="mt-3 font-serif text-4xl font-semibold text-neutral-900">Inventory for sales team</h2>
        </div>
        <div className="rounded-full border border-[rgba(31,41,55,0.08)] bg-[rgba(248,246,240,0.92)] px-4 py-2 text-sm font-semibold text-neutral-500">
          {dashboard.properties.length} apartments
        </div>
      </div>

      <div className="mt-6 overflow-hidden rounded-[1.5rem] border border-[rgba(31,41,55,0.08)]">
        <div className="grid grid-cols-[1.1fr_1fr_0.9fr_0.8fr_0.8fr] gap-4 bg-[rgba(248,246,240,0.95)] px-4 py-3 text-xs font-black uppercase tracking-[0.18em] text-neutral-500">
          <span>Apartment</span>
          <span>Location</span>
          <span>Price</span>
          <span>Status</span>
          <span>Added</span>
        </div>
        <div className="divide-y divide-[rgba(31,41,55,0.08)] bg-white">
          {dashboard.properties.map((property) => (
            <div key={property.id} className="grid grid-cols-[1.1fr_1fr_0.9fr_0.8fr_0.8fr] gap-4 px-4 py-4 text-sm">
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
  );
}
