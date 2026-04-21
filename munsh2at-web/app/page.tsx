import { FeaturedSection } from "@/components/home/FeaturedSection";
import { Hero } from "@/components/home/Hero";
import { ValueStrip } from "@/components/home/ValueStrip";
import { demoProperties } from "@/lib/demo-data";
import { getProperties, REVALIDATE_SECONDS } from "@/lib/api";

export const dynamic = "force-dynamic";
export const revalidate = REVALIDATE_SECONDS;

export default async function HomePage() {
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
    <main>
      <Hero />
      <FeaturedSection properties={properties} />
      <ValueStrip />
    </main>
  );
}
