"use client";

import Image from "next/image";
import { useMemo, useState } from "react";

type PropertyGalleryProps = {
  title: string;
  images: string[];
  status: string;
  isSoldOut: boolean;
};

export function PropertyGallery({ title, images, status, isSoldOut }: PropertyGalleryProps) {
  const galleryImages = useMemo(() => images.filter(Boolean), [images]);
  const [selectedImage, setSelectedImage] = useState<string | null>(null);

  if (galleryImages.length === 0) {
    return null;
  }

  const activeImage = selectedImage && galleryImages.includes(selectedImage)
    ? selectedImage
    : galleryImages[0];

  return (
    <div className="glass-card overflow-hidden rounded-[2.5rem]">
      <div className="relative h-[24rem] md:h-[34rem]">
        <Image src={activeImage} alt={title} fill className="object-cover" priority />
        <div className="absolute inset-0 bg-gradient-to-t from-[rgba(31,22,12,0.74)] via-transparent to-transparent" />
        <div className="absolute left-6 top-6">
          <span className={`status-badge ${status}`}>
            {isSoldOut ? "تم البيع" : "متاح"}
          </span>
        </div>
      </div>

      {galleryImages.length > 1 && (
        <div className="grid gap-4 p-6 sm:grid-cols-2 xl:grid-cols-4">
          {galleryImages.map((image, index) => {
            const isActive = image === activeImage;

            return (
              <button
                key={`${image}-${index}`}
                type="button"
                onClick={() => setSelectedImage(image)}
                className={`group relative h-28 overflow-hidden rounded-[1.4rem] border transition duration-200 sm:h-32 ${
                  isActive
                    ? "border-brand-strong shadow-[0_0_0_3px_rgba(184,137,31,0.2)]"
                    : "border-transparent hover:-translate-y-1 hover:border-[rgba(184,137,31,0.35)]"
                }`}
                aria-label={`عرض الصورة ${index + 1} بحجم كبير`}
                aria-pressed={isActive}
              >
                <Image
                  src={image}
                  alt={`${title} view ${index + 1}`}
                  fill
                  sizes="(max-width: 768px) 50vw, 25vw"
                  className={`object-cover transition duration-300 ${isActive ? "scale-[1.02]" : "group-hover:scale-105"}`}
                />
                <div className={`absolute inset-0 transition ${isActive ? "bg-[rgba(31,22,12,0.08)]" : "bg-[rgba(31,22,12,0.22)] group-hover:bg-[rgba(31,22,12,0.08)]"}`} />
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
