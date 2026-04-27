import Link from "next/link";
import { notFound } from "next/navigation";

import { PropertyGallery } from "@/components/property/PropertyGallery";
import { PropertyActivityTracker } from "@/components/sales/PropertyActivityTracker";
import { getProperty } from "@/lib/api";
import { demoProperties } from "@/lib/demo-data";
import { PROPERTY_PLACEHOLDER_IMAGE } from "@/lib/image-url";

import LeadForm from "./LeadForm";

export const revalidate = 300;

export default async function PropertyPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const property = (await getProperty(id).catch(() => null)) ?? demoProperties.find((item) => item.id === Number(id)) ?? null;

  if (!property) {
    return notFound();
  }

  const images = property.image_urls.length > 0
    ? property.image_urls
    : [property.cover_image ?? PROPERTY_PLACEHOLDER_IMAGE];
  const isSoldOut = property.status === "sold_out";

  return (
    <main className="pb-16 pt-6 sm:pb-20 sm:pt-10">
      <PropertyActivityTracker eventType="property_viewed" propertyId={property.id} meta={{ source: "property-page" }} />
      <section className="shell">
        <div className="mb-6 flex flex-wrap items-center gap-2 text-xs text-muted sm:mb-8 sm:text-sm">
          <Link href="/" className="hover:text-foreground">الرئيسية</Link>
          <span>/</span>
          <Link href="/properties" className="hover:text-foreground">العقارات</Link>
          <span>/</span>
          <span className="text-foreground">{property.title}</span>
        </div>

        <div className="grid gap-8 lg:grid-cols-[1.25fr_0.75fr]">
          <div className="space-y-8">
            <PropertyGallery title={property.title} images={images} status={property.status} isSoldOut={isSoldOut} />

            <div className="glass-card rounded-[1.75rem] p-5 sm:rounded-[2.5rem] sm:p-8 md:p-10">
              <div className="flex flex-col gap-5 md:flex-row md:items-end md:justify-between md:gap-6">
                <div>
                  <p className="eyebrow">{isSoldOut ? "عقار مغلق" : "عقار حصري"}</p>
                  <h1 className="section-title mt-4 text-3xl leading-tight text-foreground sm:text-4xl md:text-7xl">{property.title}</h1>
                  <p className="mt-3 text-sm text-muted sm:mt-4 sm:text-base">{property.location ?? "موقع مميز"}</p>
                </div>
                <div className="w-full rounded-[1.4rem] bg-surface-strong/80 px-5 py-4 text-right sm:w-auto sm:rounded-[1.8rem] sm:px-6 sm:py-5">
                  <p className="text-xs font-extrabold tracking-[0.18em] text-muted">السعر الابتدائي</p>
                  <p className="mt-2 text-2xl font-black text-brand-strong sm:text-3xl">{property.price.toLocaleString("en-EG")} جنيه</p>
                </div>
              </div>

              <div className="mt-6 grid gap-3 sm:mt-8 sm:gap-4 md:grid-cols-4">
                {[
                  { label: "المساحة", value: property.area ?? "-" },
                  { label: "غرف النوم", value: property.bedrooms ?? "-" },
                  { label: "الحمامات", value: property.bathrooms ?? "-" },
                  { label: "الجراج", value: property.garage ?? "-" },
                ].map((item) => (
                  <div key={item.label} className="rounded-[1.6rem] bg-surface-strong/65 p-5">
                    <p className="text-xs font-extrabold tracking-[0.18em] text-muted">{item.label}</p>
                    <p className="mt-3 text-xl font-black text-foreground">{item.value}</p>
                  </div>
                ))}
              </div>

              <div className="mt-8 sm:mt-10">
                <h2 className="section-title text-3xl text-foreground sm:text-4xl">نظرة عامة على العقار</h2>
                <p className="mt-4 max-w-4xl text-sm leading-8 text-muted sm:text-base">
                  {property.description ?? "تم تجهيز هذا العقار ليظهر بصورة احترافية مع سهولة إرسال الاستفسار والمتابعة."}
                </p>
              </div>
            </div>
          </div>

          <div className="space-y-6 lg:sticky lg:top-28 lg:self-start">
            <LeadForm
              propertyId={property.id}
              propertyStatus={property.status}
              salesContact={property.sales_contact}
              soldFeedback={property.sold_feedback ?? null}
            />
          </div>
        </div>
      </section>
    </main>
  );
}
