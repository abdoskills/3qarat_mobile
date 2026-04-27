"use client";

import Image from "next/image";
import { useState } from "react";

import { isOptimizerSafeImageUrl, PROPERTY_PLACEHOLDER_IMAGE } from "@/lib/image-url";
import { Property } from "@/types/api";

import { TrackedPropertyLink } from "./TrackedPropertyLink";
import { StatusBadge } from "./StatusBadge";

type PropertyCardProps = {
  property: Property;
  featured?: boolean;
};

export function PropertyCard({ property, featured = false }: PropertyCardProps) {
  const image = property.cover_image ?? property.image_urls[0] ?? PROPERTY_PLACEHOLDER_IMAGE;

  return (
    <TrackedPropertyLink
      href={`/properties/${property.id}`}
      propertyId={property.id}
      className={`group overflow-hidden rounded-[2rem] border border-white/55 bg-surface/80 transition duration-300 hover:-translate-y-1 hover:shadow-[0_24px_60px_rgba(41,28,8,0.18)] ${
        featured ? "gold-ring" : "shadow-[0_20px_40px_rgba(41,28,8,0.08)]"
      }`}
    >
      <div className={`relative ${featured ? "h-72 sm:h-80 lg:h-[23rem]" : "h-60 sm:h-64"}`}>
        <PropertyCardImage key={image} image={image} title={property.title} featured={featured} />
        <div className="absolute inset-0 bg-gradient-to-t from-[rgba(31,22,12,0.8)] via-[rgba(31,22,12,0.12)] to-transparent" />
        <div className="absolute left-5 top-5">
          <StatusBadge status={property.status} />
        </div>
      </div>

      <div className="space-y-4 p-4 sm:space-y-5 sm:p-6">
        <div className="flex items-start justify-between gap-3 sm:gap-4">
          <div>
            <h3 className="font-serif text-2xl leading-none tracking-[-0.03em] text-foreground sm:text-3xl">{property.title}</h3>
            <p className="mt-2 text-sm font-medium text-muted">{property.location ?? "موقع مميز"}</p>
          </div>
          <p className="shrink-0 text-right text-xs font-extrabold tracking-[0.18em] text-brand-strong sm:text-sm">
            {featured ? "مميز" : "عقار"}
          </p>
        </div>

        <div className="grid grid-cols-3 gap-2 rounded-[1.25rem] bg-surface-strong/80 p-3 text-center text-sm sm:gap-3 sm:rounded-[1.5rem] sm:p-4">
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

        <div className="flex items-end justify-between gap-3 sm:gap-4">
          <div>
            <p className="text-xs font-extrabold tracking-[0.18em] text-muted">السعر الابتدائي</p>
            <p className="mt-1 text-xl font-black text-brand-strong sm:text-2xl">{property.price.toLocaleString("en-EG")} جنيه</p>
          </div>
          <span className="button-secondary shrink-0 px-4 py-2.5 text-sm sm:px-5 sm:py-3">عرض العقار</span>
        </div>
      </div>
    </TrackedPropertyLink>
  );
}

function PropertyCardImage({ image, title, featured }: { image: string; title: string; featured: boolean }) {
  const [currentImage, setCurrentImage] = useState(image);
  const [imageLoaded, setImageLoaded] = useState(false);
  const imageIsOptimizerSafe = isOptimizerSafeImageUrl(currentImage);

  return (
    <>
      {!imageLoaded && <div className="image-loading-surface absolute inset-0" aria-hidden="true" />}
      <Image
        src={currentImage}
        alt={title}
        fill
        unoptimized={!imageIsOptimizerSafe}
        sizes={featured ? "(max-width: 640px) 100vw, (max-width: 1200px) 50vw, 33vw" : "(max-width: 640px) 100vw, (max-width: 1200px) 50vw, 25vw"}
        loading={featured ? "eager" : "lazy"}
        priority={featured}
        onLoad={() => setImageLoaded(true)}
        onError={() => setCurrentImage(PROPERTY_PLACEHOLDER_IMAGE)}
        className={`object-cover transition duration-500 ${imageLoaded ? "opacity-100" : "opacity-0"} group-hover:scale-105`}
      />
    </>
  );
}
