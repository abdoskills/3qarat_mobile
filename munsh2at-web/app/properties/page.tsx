import { PropertyListingClient } from "@/components/property/PropertyListingClient";
import { demoProperties } from "@/lib/demo-data";
import { getProperties, REVALIDATE_SECONDS } from "@/lib/api";

export const revalidate = REVALIDATE_SECONDS;

export default async function PropertiesPage() {
  let properties = demoProperties;

  try {
    const backendProperties = await getProperties();

    if (backendProperties.length > 0) {
      properties = backendProperties;
    }
  } catch {
    properties = demoProperties;
  }

  return (
    <main className="pb-20 pt-10">
      <section className="shell py-10">
        <div className="glass-card rounded-[2.5rem] p-8 md:p-12">
          <p className="eyebrow">Live inventory</p>
          <h1 className="section-title mt-4 text-5xl text-foreground md:text-7xl">Every active listing, styled for serious buyers.</h1>
          <p className="mt-4 max-w-3xl text-base leading-8 text-muted">
            Browse the full property collection, filter by availability, and move directly from discovery into a backend-connected inquiry flow.
          </p>
        </div>
      </section>

      <section className="shell">
        <PropertyListingClient properties={properties} />
      </section>
    </main>
  );
}
