import type { Metadata } from "next";

import { SalesPropertyForm } from "@/components/sales/SalesPropertyForm";

export const metadata: Metadata = {
  title: "Add Apartment | Munsh2at Estates",
  description: "Simple sales page to add a new apartment into the workspace.",
};

export default function NewApartmentPage() {
  return (
    <section className="sales-sheet">
      <p className="sales-kicker">Add Apartment</p>
      <h2 className="mt-3 font-serif text-4xl font-semibold text-neutral-900">New apartment sheet</h2>
      <p className="mt-3 max-w-2xl text-base leading-7 text-neutral-500">
        Keep it simple. Add the main apartment details first, then sales can continue from the dashboard.
      </p>

      <div className="mt-8">
        <SalesPropertyForm />
      </div>
    </section>
  );
}
