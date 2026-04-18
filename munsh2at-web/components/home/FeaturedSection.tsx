import Link from "next/link";

import { Property } from "@/types/api";

import { PropertyCard } from "@/components/property/PropertyCard";

export function FeaturedSection({ properties }: { properties: Property[] }) {
  return (
    <section className="shell py-20">
      <div className="mb-10 flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
        <div>
          <p className="eyebrow">Featured selection</p>
          <h2 className="section-title mt-4 text-5xl text-foreground md:text-6xl">Signature listings that define the market.</h2>
        </div>
        <Link href="/properties" className="button-secondary self-start">
          View All Properties
        </Link>
      </div>

      <div className="grid gap-8 md:grid-cols-2 xl:grid-cols-3">
        {properties.slice(0, 3).map((property, index) => (
          <PropertyCard key={property.id} property={property} featured={index === 0} />
        ))}
      </div>
    </section>
  );
}
