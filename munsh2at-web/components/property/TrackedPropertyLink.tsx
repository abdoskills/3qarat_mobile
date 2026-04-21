"use client";

import Link from "next/link";

import { trackSalesActivity } from "@/lib/api";

type Props = {
  href: string;
  propertyId: number;
  className: string;
  children: React.ReactNode;
};

export function TrackedPropertyLink({ href, propertyId, className, children }: Props) {
  return (
    <Link
      href={href}
      prefetch={false}
      className={className}
      onClick={() => {
        void trackSalesActivity({
          property_id: propertyId,
          event_type: "property_link_visited",
          meta: {
            source: "property-card",
          },
        }).catch(() => null);
      }}
    >
      {children}
    </Link>
  );
}
