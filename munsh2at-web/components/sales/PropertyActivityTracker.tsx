"use client";

import { useEffect } from "react";

import { trackSalesActivity } from "@/lib/api";

type Props = {
  eventType: "property_viewed" | "inquiry_opened" | "inquiry_submitted" | "property_link_visited";
  propertyId: number;
  visitorName?: string;
  visitorPhone?: string;
  meta?: Record<string, string | number | boolean | null>;
};

export function PropertyActivityTracker({ eventType, propertyId, visitorName, visitorPhone, meta }: Props) {
  useEffect(() => {
    void trackSalesActivity({
      event_type: eventType,
      property_id: propertyId,
      visitor_name: visitorName,
      visitor_phone: visitorPhone,
      meta,
    }).catch(() => null);
  }, [eventType, meta, propertyId, visitorName, visitorPhone]);

  return null;
}
