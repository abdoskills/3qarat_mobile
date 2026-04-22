import Link from "next/link";

import { PropertyCard } from "@/components/property/PropertyCard";
import { Property } from "@/types/api";

export function FeaturedSection({ properties }: { properties: Property[] }) {
  return (
    <section className="shell py-14 sm:py-16 md:py-20">
      <div className="mb-8 flex justify-stretch sm:mb-10 sm:justify-end">
        <Link href="/properties" className="button-secondary w-full sm:w-auto">
          عرض كل العقارات
        </Link>
      </div>

      <div className="grid gap-5 sm:gap-6 md:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4">
        {properties.slice(0, 12).map((property, index) => (
          <PropertyCard key={property.id} property={property} featured={index === 0} />
        ))}
      </div>
    </section>
  );
}
