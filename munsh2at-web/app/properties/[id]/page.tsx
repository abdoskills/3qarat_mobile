import Link from "next/link";
import { notFound } from "next/navigation";

import { PropertyGallery } from "@/components/property/PropertyGallery";
import { PropertyActivityTracker } from "@/components/sales/PropertyActivityTracker";
import { getProperty, REVALIDATE_SECONDS } from "@/lib/api";
import { demoProperties } from "@/lib/demo-data";

import LeadForm from "./LeadForm";

export const dynamic = "force-dynamic";
export const revalidate = REVALIDATE_SECONDS;

export default async function PropertyPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const property = (await getProperty(id).catch(() => null)) ?? demoProperties.find((item) => item.id === Number(id)) ?? null;

  if (!property) {
    return notFound();
  }

  const images = property.image_urls.length > 0
    ? property.image_urls
    : [property.cover_image ?? "https://images.unsplash.com/photo-1506744038136-46273834b3fb?auto=format&fit=crop&w=1200&q=80"];
  const isSoldOut = property.status === "sold_out";

  return (
    <main className="pb-20 pt-10">
      <PropertyActivityTracker eventType="property_viewed" propertyId={property.id} meta={{ source: "property-page" }} />
      <section className="shell">
        <div className="mb-8 flex flex-wrap items-center gap-2 text-sm text-muted">
          <Link href="/" className="hover:text-foreground">الرئيسية</Link>
          <span>/</span>
          <Link href="/properties" className="hover:text-foreground">العقارات</Link>
          <span>/</span>
          <span className="text-foreground">{property.title}</span>
        </div>

        <div className="grid gap-8 lg:grid-cols-[1.25fr_0.75fr]">
          <div className="space-y-8">
            <PropertyGallery title={property.title} images={images} status={property.status} isSoldOut={isSoldOut} />

            <div className="glass-card rounded-[2.5rem] p-8 md:p-10">
              <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
                <div>
                  <p className="eyebrow">{isSoldOut ? "عقار مغلق" : "عقار حصري"}</p>
                  <h1 className="section-title mt-4 text-5xl text-foreground md:text-7xl">{property.title}</h1>
                  <p className="mt-4 text-base text-muted">{property.location ?? "موقع مميز"}</p>
                </div>
                <div className="rounded-[1.8rem] bg-surface-strong/80 px-6 py-5 text-right">
                  <p className="text-xs font-extrabold tracking-[0.18em] text-muted">السعر الابتدائي</p>
                  <p className="mt-2 text-3xl font-black text-brand-strong">{property.price.toLocaleString()} EGP</p>
                </div>
              </div>

              <div className="mt-8 grid gap-4 md:grid-cols-4">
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

              <div className="mt-10">
                <h2 className="section-title text-4xl text-foreground">نظرة عامة على العقار</h2>
                <p className="mt-4 max-w-4xl text-base leading-8 text-muted">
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
