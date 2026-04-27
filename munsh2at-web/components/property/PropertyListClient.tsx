"use client";
import { useState } from "react";
import { deleteProperty } from "@/lib/api";

export default function PropertyListClient({
  properties: initialProperties,
  token,
  formatCurrency,
  formatDate,
  statusLabels
}: {
  properties: any[];
  token: string;
  formatCurrency: (n: number) => string;
  formatDate: (d: string) => string;
  statusLabels: Record<string, string>;
}) {
  const [properties, setProperties] = useState(initialProperties);
  const [deletingId, setDeletingId] = useState<number|null>(null);

  async function handleDelete(id: number) {
    if (!window.confirm("هل أنت متأكد أنك تريد حذف هذا العقار؟ لا يمكن التراجع عن هذا الإجراء!")) return;
    setDeletingId(id);
    try {
      await deleteProperty(id, token);
      setProperties((prev) => prev.filter((p) => p.id !== id));
    } finally {
      setDeletingId(null);
    }
  }

  return (
    <div className="mt-6 overflow-x-auto rounded-[1.25rem] border border-[rgba(31,41,55,0.08)] sm:rounded-[1.5rem]">
      <div className="grid min-w-[760px] grid-cols-[1.1fr_1fr_0.9fr_0.8fr_0.8fr_0.5fr] gap-4 bg-[rgba(248,246,240,0.95)] px-4 py-3 text-xs font-black uppercase tracking-[0.18em] text-neutral-500">
        <span>العقار</span>
        <span>الموقع</span>
        <span>السعر</span>
        <span>الحالة</span>
        <span>تاريخ الإضافة</span>
        <span>حذف</span>
      </div>
      <div className="divide-y divide-[rgba(31,41,55,0.08)] bg-white">
        {properties.map((property) => (
          <div key={property.id} className="grid min-w-[760px] grid-cols-[1.1fr_1fr_0.9fr_0.8fr_0.8fr_0.5fr] gap-4 px-4 py-4 text-sm items-center">
            <p className="font-semibold text-neutral-900">{property.title}</p>
            <p className="text-neutral-700">{property.location ?? "الموقع غير محدد"}</p>
            <p className="text-neutral-700">{formatCurrency(property.price)}</p>
            <p className="text-neutral-700">{statusLabels[property.status] ?? property.status}</p>
            <p className="text-neutral-500">{formatDate(property.created_at)}</p>
            <button
              className="sales-mini-button sales-mini-button-danger"
              disabled={deletingId === property.id}
              onClick={() => handleDelete(property.id)}
            >
              {deletingId === property.id ? "..." : "حذف"}
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}
