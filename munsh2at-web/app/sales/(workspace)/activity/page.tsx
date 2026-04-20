import type { Metadata } from "next";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";

import { getSalesDashboard } from "@/lib/api";

export const metadata: Metadata = {
  title: "Sales Activity | Munsh2at Estates",
  description: "Recent apartment opens, inquiry starts, and submitted interest.",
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

export default async function SalesActivityPage() {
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
      <p className="sales-kicker">Activity Notebook</p>
      <h2 className="mt-3 font-serif text-4xl font-semibold text-neutral-900">Who opened, clicked, and asked</h2>

      <div className="mt-6 overflow-hidden rounded-[1.5rem] border border-[rgba(31,41,55,0.08)]">
        <div className="grid grid-cols-[1fr_1fr_0.9fr_0.8fr] gap-4 bg-[rgba(248,246,240,0.95)] px-4 py-3 text-xs font-black uppercase tracking-[0.18em] text-neutral-500">
          <span>Property</span>
          <span>Visitor</span>
          <span>Event</span>
          <span>Date</span>
        </div>
        <div className="divide-y divide-[rgba(31,41,55,0.08)] bg-white">
          {dashboard.property_activity.map((activity) => (
            <div key={activity.id} className="grid grid-cols-[1fr_1fr_0.9fr_0.8fr] gap-4 px-4 py-4 text-sm">
              <p className="font-semibold text-neutral-900">{activity.property_title ?? "Property activity"}</p>
              <p className="text-neutral-700">{activity.visitor_name ?? activity.visitor_phone ?? "Guest visitor"}</p>
              <p className="capitalize text-neutral-700">{activity.event_type.replaceAll("_", " ")}</p>
              <p className="text-neutral-500">{formatDate(activity.happened_at)}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
