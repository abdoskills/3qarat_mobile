import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";

import { demoProperties } from "@/lib/demo-data";
import { getProperty, REVALIDATE_SECONDS } from "@/lib/api";

import LeadForm from "./LeadForm";
import { PropertyActivityTracker } from "@/components/sales/PropertyActivityTracker";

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
          <Link href="/" className="hover:text-foreground">Home</Link>
          <span>/</span>
          <Link href="/properties" className="hover:text-foreground">Properties</Link>
          <span>/</span>
          <span className="text-foreground">{property.title}</span>
        </div>

        <div className="grid gap-8 lg:grid-cols-[1.25fr_0.75fr]">
          <div className="space-y-8">
            <div className="glass-card overflow-hidden rounded-[2.5rem]">
              <div className="relative h-[24rem] md:h-[34rem]">
                <Image src={images[0]} alt={property.title} fill className="object-cover" priority />
                <div className="absolute inset-0 bg-gradient-to-t from-[rgba(31,22,12,0.74)] via-transparent to-transparent" />
                <div className="absolute left-6 top-6">
                  <span className={`status-badge ${property.status}`}>
                    {isSoldOut ? "Sold Out" : "Available"}
                  </span>
                </div>
              </div>

              <div className="grid gap-4 p-6 md:grid-cols-3">
                {images.slice(1, 4).map((image, index) => (
                  <div key={`${image}-${index}`} className="relative h-36 overflow-hidden rounded-[1.4rem]">
                    <Image src={image} alt={`${property.title} view ${index + 2}`} fill className="object-cover" />
                  </div>
                ))}
              </div>
            </div>

            <div className="glass-card rounded-[2.5rem] p-8 md:p-10">
              <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
                <div>
                  <p className="eyebrow">{isSoldOut ? "Closed listing" : "Exclusive listing"}</p>
                  <h1 className="section-title mt-4 text-5xl text-foreground md:text-7xl">{property.title}</h1>
                  <p className="mt-4 text-base text-muted">{property.location ?? "Prime location"}</p>
                </div>
                <div className="rounded-[1.8rem] bg-surface-strong/80 px-6 py-5 text-right">
                  <p className="text-xs font-extrabold uppercase tracking-[0.22em] text-muted">Starting Price</p>
                  <p className="mt-2 text-3xl font-black text-brand-strong">{property.price.toLocaleString()} EGP</p>
                </div>
              </div>

              <div className="mt-8 grid gap-4 md:grid-cols-4">
                {[
                  { label: "Area", value: property.area ?? "-" },
                  { label: "Bedrooms", value: property.bedrooms ?? "-" },
                  { label: "Bathrooms", value: property.bathrooms ?? "-" },
                  { label: "Garage", value: property.garage ?? "-" },
                ].map((item) => (
                  <div key={item.label} className="rounded-[1.6rem] bg-surface-strong/65 p-5">
                    <p className="text-xs font-extrabold uppercase tracking-[0.18em] text-muted">{item.label}</p>
                    <p className="mt-3 text-xl font-black text-foreground">{item.value}</p>
                  </div>
                ))}
              </div>

              <div className="mt-10">
                <h2 className="section-title text-4xl text-foreground">Property overview</h2>
                <p className="mt-4 max-w-4xl text-base leading-8 text-muted">
                  {property.description ?? "This property has been prepared for a polished market presentation and direct inquiry flow."}
                </p>
              </div>
            </div>
          </div>

          <div className="space-y-6 lg:sticky lg:top-28 lg:self-start">
            <LeadForm propertyId={property.id} propertyStatus={property.status} salesContact={property.sales_contact} />
          </div>
        </div>
      </section>
    </main>
  );
}
