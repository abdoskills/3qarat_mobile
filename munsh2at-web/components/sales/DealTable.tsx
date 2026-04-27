import { SalesWorkspaceDeal } from "@/types/api";
import { DealActionButtons } from "@/components/sales/DealActionButtons";

type Props = {
  deals: SalesWorkspaceDeal[];
  title: string;
  emptyLabel: string;
};

function formatDate(value: string | null) {
  if (!value) {
    return "غير محدد";
  }

  return new Intl.DateTimeFormat("ar-EG", {
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(new Date(value));
}

function formatCurrency(value: number) {
  return `${value.toLocaleString("en-EG")} جنيه`;
}

export function DealTable({ deals, title, emptyLabel }: Props) {
  return (
    <section className="sales-sheet">
      <div className="flex items-center justify-between gap-4">
        <div>
          <p className="sales-kicker">الصفقات</p>
          <h2 className="font-serif text-2xl font-semibold text-neutral-900 sm:text-3xl">{title}</h2>
        </div>
        <div className="rounded-full border border-[rgba(31,41,55,0.08)] bg-[rgba(248,246,240,0.92)] px-4 py-2 text-sm font-semibold text-neutral-500">
          {deals.length} عنصر
        </div>
      </div>

      <div className="mt-6 overflow-x-auto rounded-[1.25rem] border border-[rgba(31,41,55,0.08)] sm:rounded-[1.5rem]">
        <div className="grid min-w-[920px] grid-cols-[1.1fr_1fr_0.9fr_0.8fr_0.8fr_1fr] gap-4 bg-[rgba(248,246,240,0.95)] px-4 py-3 text-xs font-black uppercase tracking-[0.18em] text-neutral-500">
          <span>العميل</span>
          <span>العقار</span>
          <span>المسؤول</span>
          <span>القيمة</span>
          <span>التاريخ</span>
          <span>الإجراءات</span>
        </div>
        <div className="divide-y divide-[rgba(31,41,55,0.08)] bg-white">
          {deals.length === 0 && <div className="px-4 py-6 text-sm text-neutral-500">{emptyLabel}</div>}
          {deals.map((deal) => (
            <div key={deal.id} className="grid min-w-[920px] grid-cols-[1.1fr_1fr_0.9fr_0.8fr_0.8fr_1fr] gap-4 px-4 py-4 text-sm">
              <div>
                <p className="font-semibold text-neutral-900">{deal.client_name}</p>
                <p className="mt-1 text-xs text-neutral-500">{deal.client_phone}</p>
              </div>
              <div>
                <p className="font-semibold text-neutral-900">{deal.property_title ?? "لا يوجد عقار بعد"}</p>
                {deal.property_price > 0 && <p className="mt-1 text-xs text-neutral-500">{formatCurrency(deal.property_price)}</p>}
              </div>
              <p className="text-neutral-700">{deal.assigned_sales_name ?? "غير مُعيّن"}</p>
              <p className="text-neutral-700">{deal.sale_amount > 0 ? formatCurrency(deal.sale_amount) : "-"}</p>
              <p className="text-neutral-500">{formatDate(deal.closed_at ?? deal.contacted_at ?? deal.created_at)}</p>
              <DealActionButtons dealId={deal.id} status={deal.status} />
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
