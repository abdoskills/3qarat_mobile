"use client";

import { useMemo, useState } from "react";

import { Property } from "@/types/api";

import { PropertyCard } from "./PropertyCard";
import { PropertyFilters } from "./PropertyFilters";

export function PropertyListingClient({ properties }: { properties: Property[] }) {
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("all");

  const filteredProperties = useMemo(() => {
    return properties.filter((property) => {
      const matchesSearch =
        !search ||
        property.title.toLowerCase().includes(search.toLowerCase()) ||
        (property.location ?? "").toLowerCase().includes(search.toLowerCase());

      const matchesStatus = status === "all" || property.status === status;

      return matchesSearch && matchesStatus;
    });
  }, [properties, search, status]);

  return (
    <div className="space-y-6 sm:space-y-8">
      <PropertyFilters
        search={search}
        status={status}
        onSearchChange={setSearch}
        onStatusChange={setStatus}
      />

      {filteredProperties.length > 0 ? (
        <div className="grid gap-5 sm:gap-6 md:grid-cols-2 xl:grid-cols-3">
          {filteredProperties.map((property) => (
            <PropertyCard key={property.id} property={property} />
          ))}
        </div>
      ) : (
        <div className="glass-card rounded-[1.75rem] p-7 text-center sm:rounded-[2rem] sm:p-10">
          <p className="text-sm font-extrabold tracking-[0.18em] text-brand-strong">لا توجد نتائج</p>
          <h3 className="mt-4 font-serif text-3xl leading-tight text-foreground sm:text-4xl">
            لا توجد عقارات مطابقة لهذه الفلاتر حاليًا.
          </h3>
          <p className="mt-3 text-sm leading-7 text-muted sm:text-base">
            جرّب موقعًا آخر أو عد إلى عرض كل العقارات لاستكشاف كامل المخزون.
          </p>
        </div>
      )}
    </div>
  );
}
