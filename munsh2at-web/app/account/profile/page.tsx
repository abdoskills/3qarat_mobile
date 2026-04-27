import type { Metadata } from "next";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";

import { ClientLogoutButton } from "@/components/account/ClientLogoutButton";
import { API_BASE_URL } from "@/lib/api-config";
import { LeadResponse } from "@/types/api";

export const metadata: Metadata = {
  title: "الملف الشخصي | منشآت العقارية",
  description: "ملف العميل وسجل الصفقات.",
};

const statusLabels: Record<string, string> = {
  new: "جديد",
  in_progress: "قيد المتابعة",
  sold: "تم البيع",
  lost: "مغلق",
};

function formatDate(value: string | null | undefined) {
  if (!value) {
    return "غير متاح";
  }

  return new Intl.DateTimeFormat("ar-EG", {
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(new Date(value));
}

async function getProfile(token: string) {
  const response = await fetch(`${API_BASE_URL}/api/client-auth/profile`, {
    cache: "no-store",
    headers: {
      Accept: "application/json",
      Authorization: `Bearer ${token}`,
    },
  });

  if (response.status === 401) {
    redirect("/account/login");
  }

  if (!response.ok) {
    throw new Error("تعذر تحميل الملف الشخصي.");
  }

  return response.json() as Promise<{
    user: {
      name: string;
      email: string;
      phone: string | null;
    };
    deals: LeadResponse[];
  }>;
}

export default async function ClientProfilePage() {
  const token = (await cookies()).get("client_account_token")?.value;

  if (!token) {
    redirect("/account/login");
  }

  const profile = await getProfile(token);

  return (
    <main className="shell py-10">
      <div className="grid gap-6 lg:grid-cols-[320px_minmax(0,1fr)]">
        <aside className="sales-sheet h-fit">
          <p className="sales-kicker">الملف الشخصي</p>
          <h1 className="mt-3 text-3xl font-semibold text-neutral-900">{profile.user.name}</h1>
          <div className="mt-5 space-y-3">
            <div className="rounded-[1.1rem] bg-[rgba(248,246,240,0.92)] p-4">
              <p className="text-xs font-black text-neutral-500">البريد الإلكتروني</p>
              <p className="mt-2 text-sm font-semibold text-neutral-900">{profile.user.email}</p>
            </div>
            <div className="rounded-[1.1rem] bg-[rgba(248,246,240,0.92)] p-4">
              <p className="text-xs font-black text-neutral-500">رقم الهاتف</p>
              <p className="mt-2 text-sm font-semibold text-neutral-900">{profile.user.phone ?? "لا يوجد رقم هاتف"}</p>
            </div>
          </div>
          <div className="mt-6">
            <ClientLogoutButton />
          </div>
        </aside>

        <section className="sales-sheet">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="sales-kicker">سجل الصفقات</p>
              <h2 className="mt-3 text-3xl font-semibold text-neutral-900">كل الاستفسارات والصفقات الخاصة بك</h2>
            </div>
            <div className="rounded-full border border-[rgba(31,41,55,0.08)] bg-[rgba(248,246,240,0.92)] px-4 py-2 text-sm font-semibold text-neutral-500">
              {profile.deals.length} صفقة
            </div>
          </div>

          <div className="mt-6 space-y-3">
            {profile.deals.length === 0 && (
              <p className="rounded-[1.25rem] bg-[rgba(248,246,240,0.92)] px-4 py-5 text-sm text-neutral-500">
                لا توجد صفقات مرتبطة بحسابك حتى الآن.
              </p>
            )}

            {profile.deals.map((deal) => (
              <article key={deal.id} className="rounded-[1.4rem] border border-[rgba(31,41,55,0.08)] bg-white p-4">
                <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                  <div>
                    <p className="text-lg font-semibold text-neutral-900">{deal.property_title ?? "عقار غير محدد"}</p>
                    <p className="mt-1 text-sm text-neutral-500">{deal.client_note ?? "لا توجد ملاحظات"}</p>
                  </div>
                  <span className="w-fit rounded-full bg-[rgba(35,68,61,0.08)] px-3 py-1 text-sm font-bold text-neutral-700">
                    {statusLabels[deal.status] ?? deal.status}
                  </span>
                </div>

                <div className="mt-4 grid gap-3 text-sm sm:grid-cols-3">
                  <div>
                    <p className="text-neutral-500">مسؤول المبيعات</p>
                    <p className="mt-1 font-semibold text-neutral-900">{deal.assigned_sales_name ?? "غير محدد"}</p>
                  </div>
                  <div>
                    <p className="text-neutral-500">تاريخ الإرسال</p>
                    <p className="mt-1 font-semibold text-neutral-900">{formatDate(deal.created_at)}</p>
                  </div>
                  <div>
                    <p className="text-neutral-500">تاريخ الإغلاق</p>
                    <p className="mt-1 font-semibold text-neutral-900">{formatDate(deal.closed_at)}</p>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </section>
      </div>
    </main>
  );
}
