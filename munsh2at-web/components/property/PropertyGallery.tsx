"use client";

import Image from "next/image";
import { useMemo, useState } from "react";

import { isOptimizerSafeImageUrl, PROPERTY_PLACEHOLDER_IMAGE } from "@/lib/image-url";

type PropertyGalleryProps = {
  title: string;
  images: string[];
  status: string;
  isSoldOut: boolean;
};

export function PropertyGallery({ title, images, status, isSoldOut }: PropertyGalleryProps) {
  const galleryImages = useMemo(() => {
    const validImages = images.filter(Boolean);
    return validImages.length > 0 ? validImages : [PROPERTY_PLACEHOLDER_IMAGE];
  }, [images]);
  const [selectedImage, setSelectedImage] = useState<string | null>(null);
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});

  const activeImage = selectedImage && galleryImages.includes(selectedImage)
    ? selectedImage
    : galleryImages[0];

  const resolvedActiveImage = failedImages[activeImage] ? PROPERTY_PLACEHOLDER_IMAGE : activeImage;

  function markImageAsFailed(image: string) {
    setFailedImages((current) => (current[image] ? current : { ...current, [image]: true }));
  }

  return (
    <div className="glass-card overflow-hidden rounded-[1.75rem] sm:rounded-[2.5rem]">
      <div className="relative h-[16rem] sm:h-[22rem] md:h-[28rem] lg:h-[34rem]">
        <MainGalleryImage
          key={resolvedActiveImage}
          image={resolvedActiveImage}
          title={title}
          onError={() => markImageAsFailed(activeImage)}
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[rgba(31,22,12,0.74)] via-transparent to-transparent" />
        <div className="absolute left-4 top-4 sm:left-6 sm:top-6">
          <span className={`status-badge ${status}`}>
            {isSoldOut ? "تم البيع" : "متاح"}
          </span>
        </div>
      </div>

      {galleryImages.length > 1 && (
        <div className="grid gap-3 p-4 sm:grid-cols-2 sm:gap-4 sm:p-6 xl:grid-cols-4">
          {galleryImages.map((image, index) => {
            const isActive = image === activeImage;
            const thumbnailImage = failedImages[image] ? PROPERTY_PLACEHOLDER_IMAGE : image;
            const thumbnailIsOptimizerSafe = isOptimizerSafeImageUrl(thumbnailImage);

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
                  src={thumbnailImage}
                  alt={`${title} view ${index + 1}`}
                  fill
                  unoptimized={!thumbnailIsOptimizerSafe}
                  sizes="(max-width: 640px) 45vw, (max-width: 1280px) 22vw, 180px"
                  loading={index < 2 ? "eager" : "lazy"}
                  onError={() => markImageAsFailed(image)}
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

function MainGalleryImage({ image, title, onError }: { image: string; title: string; onError: () => void }) {
  const [mainImageLoaded, setMainImageLoaded] = useState(false);
  const activeImageIsOptimizerSafe = isOptimizerSafeImageUrl(image);

  return (
    <>
      {!mainImageLoaded && <div className="image-loading-surface absolute inset-0" aria-hidden="true" />}
      <Image
        src={image}
        alt={title}
        fill
        priority
        unoptimized={!activeImageIsOptimizerSafe}
        sizes="(max-width: 640px) 100vw, (max-width: 1024px) 90vw, 70vw"
        onLoad={() => setMainImageLoaded(true)}
        onError={onError}
        className={`object-cover transition duration-500 ${mainImageLoaded ? "opacity-100" : "opacity-0"}`}
      />
    </>
  );
}
