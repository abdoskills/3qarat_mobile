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
    <div className="space-y-8">
      <PropertyFilters
        search={search}
        status={status}
        onSearchChange={setSearch}
        onStatusChange={setStatus}
      />

      {filteredProperties.length > 0 ? (
        <div className="grid gap-8 md:grid-cols-2 xl:grid-cols-3">
          {filteredProperties.map((property) => (
            <PropertyCard key={property.id} property={property} />
          ))}
        </div>
      ) : (
        <div className="glass-card rounded-[2rem] p-10 text-center">
          <p className="text-sm font-extrabold uppercase tracking-[0.18em] text-brand-strong">No matches</p>
          <h3 className="mt-4 font-serif text-4xl text-foreground">No properties match these filters right now.</h3>
          <p className="mt-3 text-muted">Try another location, or switch back to all listings to explore the full inventory.</p>
        </div>
      )}
    </div>
  );
}
