"use client";
import { useMemo, useState } from "react";
import { deleteProperty } from "@/lib/api";
import type { SalesWorkspaceProperty } from "@/types/api";

export default function PropertyListClient({
  properties: initialProperties,
  token,
  isAdminView = false,
  formatCurrency,
  formatDate,
  statusLabels,
}: {
  properties: SalesWorkspaceProperty[];
  token: string;
  isAdminView?: boolean;
  formatCurrency: (n: number) => string;
  formatDate: (d: string) => string;
  statusLabels: Record<string, string>;
}) {
  const [properties, setProperties] = useState(initialProperties);
  const [brokerFilter, setBrokerFilter] = useState("");
  const [deletingId, setDeletingId] = useState<number | null>(null);

  const filteredProperties = useMemo(() => {
    if (!isAdminView || brokerFilter.trim() === "") {
      return properties;
    }

    const query = brokerFilter.trim().toLowerCase();

    return properties.filter((property) => (property.broker_name ?? "").toLowerCase().includes(query));
  }, [brokerFilter, isAdminView, properties]);

  async function handleDelete(id: number) {
    if (!window.confirm("Are you sure you want to delete this property? This cannot be undone.")) return;
    setDeletingId(id);
    try {
      await deleteProperty(id, token);
      setProperties((prev) => prev.filter((p) => p.id !== id));
    } finally {
      setDeletingId(null);
    }
  }

  const headerGridClass = isAdminView
    ? "grid-cols-[1fr_1fr_1fr_0.9fr_0.8fr_0.8fr_0.5fr]"
    : "grid-cols-[1.1fr_1fr_0.9fr_0.8fr_0.8fr_0.5fr]";

  const rowGridClass = isAdminView
    ? "grid-cols-[1fr_1fr_1fr_0.9fr_0.8fr_0.8fr_0.5fr]"
    : "grid-cols-[1.1fr_1fr_0.9fr_0.8fr_0.8fr_0.5fr]";

  return (
    <div className="mt-6 overflow-x-auto rounded-[1.25rem] border border-[rgba(31,41,55,0.08)] sm:rounded-[1.5rem]">
      {isAdminView && (
        <div className="border-b border-[rgba(31,41,55,0.08)] bg-white px-4 py-3">
          <input
            value={brokerFilter}
            onChange={(event) => setBrokerFilter(event.target.value)}
            placeholder="Search by broker name"
            className="w-full rounded-xl border border-[rgba(31,41,55,0.15)] px-3 py-2 text-sm text-neutral-700 outline-none ring-0 focus:border-[rgba(31,41,55,0.35)]"
          />
        </div>
      )}

      <div className={`grid min-w-[760px] ${headerGridClass} gap-4 bg-[rgba(248,246,240,0.95)] px-4 py-3 text-xs font-black uppercase tracking-[0.18em] text-neutral-500`}>
        <span>Property</span>
        {isAdminView && <span>Broker</span>}
        <span>Location</span>
        <span>Price</span>
        <span>Status</span>
        <span>Created</span>
        <span>Delete</span>
      </div>

      <div className="divide-y divide-[rgba(31,41,55,0.08)] bg-white">
        {filteredProperties.map((property) => (
          <div key={property.id} className={`grid min-w-[760px] ${rowGridClass} gap-4 px-4 py-4 text-sm items-center`}>
            <p className="font-semibold text-neutral-900">{property.title}</p>
            {isAdminView && <p className="text-neutral-700">{property.broker_name ?? "Not set"}</p>}
            <p className="text-neutral-700">{property.location ?? "Location not set"}</p>
            <p className="text-neutral-700">{formatCurrency(property.price)}</p>
            <p className="text-neutral-700">{statusLabels[property.status] ?? property.status}</p>
            <p className="text-neutral-500">{formatDate(property.created_at)}</p>
            <button className="sales-mini-button sales-mini-button-danger" disabled={deletingId === property.id} onClick={() => handleDelete(property.id)}>
              {deletingId === property.id ? "..." : "Delete"}
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}
