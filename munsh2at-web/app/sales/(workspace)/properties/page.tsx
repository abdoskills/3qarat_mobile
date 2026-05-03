import { cookies } from "next/headers";
import { redirect } from "next/navigation";

import PropertyListClient from "@/components/property/PropertyListClient";
import { getSalesPropertiesList } from "@/lib/api";

export const metadata = {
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
  maximumFractionDigits: 0,
});

const statusLabels: Record<string, string> = {
  available: "متاح",
  sold_out: "مباع",
};

function formatCurrency(value: number) {
  return `${currency.format(value)} جنيه`;
}

export default async function SalesPropertiesPage() {
  const cookieStore = await cookies();
  const salesToken = cookieStore.get("sales_workspace_token")?.value;
  const adminToken = cookieStore.get("admin_workspace_token")?.value;
  const token = salesToken ?? adminToken;
  const isAdminView = Boolean(adminToken && !salesToken);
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
          <h2 className="mt-3 font-serif text-3xl font-semibold text-neutral-900 sm:text-4xl">مخزون فريق المبيعات</h2>
        </div>
        <div className="rounded-full border border-[rgba(31,41,55,0.08)] bg-[rgba(248,246,240,0.92)] px-4 py-2 text-sm font-semibold text-neutral-500">
          {properties.length} عقار
        </div>
      </div>
      <PropertyListClient
        properties={properties}
        token={token ?? ""}
        isAdminView={isAdminView}
        formatCurrency={formatCurrency}
        formatDate={formatDate}
        statusLabels={statusLabels}
      />
    </section>
  );
}
