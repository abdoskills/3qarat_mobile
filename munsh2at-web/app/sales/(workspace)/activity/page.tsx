import type { Metadata } from "next";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";

import { getSalesActivityFeed } from "@/lib/api";

export const metadata: Metadata = {
  title: "نشاط المبيعات | منشآت العقارية",
  description: "آخر الزيارات وعمليات الفتح والاستفسارات.",
};

export const dynamic = "force-dynamic";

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

export default async function SalesActivityPage() {
  const cookieStore = await cookies();
  const token = cookieStore.get("sales_workspace_token")?.value ?? cookieStore.get("admin_workspace_token")?.value;
  let activityFeed;

  try {
    activityFeed = await getSalesActivityFeed(token);
  } catch (error) {
    if (error instanceof Error && /unauthorized|missing sales auth token/i.test(error.message)) {
      redirect("/sales/login");
    }

    throw error;
  }

  return (
    <section className="sales-sheet">
      <p className="sales-kicker">سجل النشاط</p>
      <h2 className="mt-3 font-serif text-3xl font-semibold text-neutral-900 sm:text-4xl">من فتح العقارات ومن استفسر</h2>

      <div className="mt-6 overflow-x-auto rounded-[1.25rem] border border-[rgba(31,41,55,0.08)] sm:rounded-[1.5rem]">
        <div className="grid min-w-[680px] grid-cols-[1fr_1fr_0.9fr_0.8fr] gap-4 bg-[rgba(248,246,240,0.95)] px-4 py-3 text-xs font-black uppercase tracking-[0.18em] text-neutral-500">
          <span>العقار</span>
          <span>الزائر</span>
          <span>الحدث</span>
          <span>التاريخ</span>
        </div>
        <div className="divide-y divide-[rgba(31,41,55,0.08)] bg-white">
          {activityFeed.map((activity) => (
            <div key={activity.id} className="grid min-w-[680px] grid-cols-[1fr_1fr_0.9fr_0.8fr] gap-4 px-4 py-4 text-sm">
              <p className="font-semibold text-neutral-900">{activity.property_title ?? "نشاط عقار"}</p>
              <p className="text-neutral-700">{activity.visitor_name ?? activity.visitor_phone ?? "زائر"}</p>
              <p className="text-neutral-700">{activityLabels[activity.event_type] ?? activity.event_type}</p>
              <p className="text-neutral-500">{formatDate(activity.happened_at)}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
