import { PropertyListingClient } from "@/components/property/PropertyListingClient";
import { demoProperties } from "@/lib/demo-data";
import { getProperties } from "@/lib/api";

export const revalidate = 300;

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
      <section className="shell">
        <PropertyListingClient properties={properties} />
      </section>
    </main>
  );
}
