"use client";

import { useState } from "react";

import { PROPERTY_PLACEHOLDER_IMAGE } from "@/lib/image-url";
import { Property } from "@/types/api";

import { TrackedPropertyLink } from "./TrackedPropertyLink";
import { StatusBadge } from "./StatusBadge";

type PropertyCardProps = {
  property: Property;
  featured?: boolean;
};

export function PropertyCard({ property, featured = false }: PropertyCardProps) {
  const image = property.cover_image ?? property.image_urls[0] ?? PROPERTY_PLACEHOLDER_IMAGE;
  const [currentImage, setCurrentImage] = useState(image);

  return (
    <TrackedPropertyLink
      href={`/properties/${property.id}`}
      propertyId={property.id}
      className={`group overflow-hidden rounded-[2rem] border border-white/55 bg-surface/80 transition duration-300 hover:-translate-y-1 hover:shadow-[0_24px_60px_rgba(41,28,8,0.18)] ${
        featured ? "gold-ring" : "shadow-[0_20px_40px_rgba(41,28,8,0.08)]"
      }`}
    >
      <div className={`relative ${featured ? "h-[23rem]" : "h-64"}`}>
        <img
          src={currentImage}
          alt={property.title}
          loading="lazy"
          onError={() => setCurrentImage(PROPERTY_PLACEHOLDER_IMAGE)}
          className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[rgba(31,22,12,0.8)] via-[rgba(31,22,12,0.12)] to-transparent" />
        <div className="absolute left-5 top-5">
          <StatusBadge status={property.status} />
        </div>
      </div>

      <div className="space-y-5 p-6">
        <div className="flex items-start justify-between gap-4">
          <div>
            <h3 className="font-serif text-3xl leading-none tracking-[-0.03em] text-foreground">{property.title}</h3>
            <p className="mt-2 text-sm font-medium text-muted">{property.location ?? "موقع مميز"}</p>
          </div>
          <p className="text-right text-sm font-extrabold tracking-[0.18em] text-brand-strong">
            {featured ? "مميز" : "عقار"}
          </p>
        </div>

        <div className="grid grid-cols-3 gap-3 rounded-[1.5rem] bg-surface-strong/80 p-4 text-center text-sm">
          <div>
            <p className="text-muted">غرف</p>
            <p className="mt-1 font-extrabold text-foreground">{property.bedrooms ?? "-"}</p>
          </div>
          <div>
            <p className="text-muted">حمامات</p>
            <p className="mt-1 font-extrabold text-foreground">{property.bathrooms ?? "-"}</p>
          </div>
          <div>
            <p className="text-muted">المساحة</p>
            <p className="mt-1 font-extrabold text-foreground">{property.area ?? "-"}</p>
          </div>
        </div>

        <div className="flex items-end justify-between gap-4">
          <div>
            <p className="text-xs font-extrabold tracking-[0.18em] text-muted">السعر الابتدائي</p>
            <p className="mt-1 text-2xl font-black text-brand-strong">{property.price.toLocaleString()} EGP</p>
          </div>
          <span className="button-secondary px-5 py-3 text-sm">عرض العقار</span>
        </div>
      </div>
    </TrackedPropertyLink>
  );
}
