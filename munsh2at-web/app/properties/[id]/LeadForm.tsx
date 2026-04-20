"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

import { trackSalesActivity } from "@/lib/api";
import { createLead } from "@/lib/api";
import { SalesContact } from "@/types/api";

type Props = {
  propertyId: number;
  propertyStatus: "available" | "sold_out";
  salesContact: SalesContact | null;
};

export default function LeadForm({ propertyId, propertyStatus, salesContact }: Props) {
  const router = useRouter();
  const [clientName, setClientName] = useState("");
  const [clientPhone, setClientPhone] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    setLoading(true);
    setError(null);

    try {
      await createLead({
        client_name: clientName,
        client_phone: clientPhone,
        client_note: message,
        property_id: propertyId,
      });

      void trackSalesActivity({
        property_id: propertyId,
        event_type: "inquiry_submitted",
        visitor_name: clientName,
        visitor_phone: clientPhone,
        meta: {
          source: "lead-form",
        },
      }).catch(() => null);

      router.push(`/inquiry-success?propertyId=${propertyId}`);
    } catch (submissionError: unknown) {
      setError(submissionError instanceof Error ? submissionError.message : "Something went wrong");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="glass-card rounded-[2rem] p-7">
      <p className="eyebrow">Speak to the team</p>
      <h2 className="section-title mt-4 text-4xl text-foreground">Request more details</h2>
      <p className="mt-3 text-sm leading-7 text-muted">
        Submit your inquiry and the assigned sales consultant will follow up with you quickly.
      </p>

      {salesContact && (
        <div className="mt-6 rounded-[1.6rem] bg-surface-strong/70 p-5">
          <p className="text-xs font-extrabold uppercase tracking-[0.18em] text-brand-strong">Direct sales contact</p>
          <p className="mt-3 text-lg font-bold text-foreground">{salesContact.name}</p>
          {salesContact.phone && <p className="text-sm text-muted">{salesContact.phone}</p>}
          {salesContact.email && <p className="text-sm text-muted">{salesContact.email}</p>}
        </div>
      )}

      {propertyStatus === "sold_out" && (
        <div className="mt-6 rounded-[1.6rem] border border-danger/20 bg-danger/8 p-5 text-danger">
          This property is already sold out. You can still contact the consultant for similar opportunities.
        </div>
      )}

      <form onSubmit={handleSubmit} className="mt-6 space-y-4">
        <div>
          <label className="mb-2 block text-xs font-extrabold uppercase tracking-[0.18em] text-muted">Full Name</label>
          <input
            value={clientName}
            onChange={(event) => setClientName(event.target.value)}
            className="w-full rounded-2xl border border-border bg-white/85 px-4 py-3 outline-none transition focus:border-brand"
            placeholder="e.g. Mahmoud Ahmed"
            required
          />
        </div>

        <div>
          <label className="mb-2 block text-xs font-extrabold uppercase tracking-[0.18em] text-muted">Phone Number</label>
          <input
            value={clientPhone}
            onChange={(event) => setClientPhone(event.target.value)}
            className="w-full rounded-2xl border border-border bg-white/85 px-4 py-3 outline-none transition focus:border-brand"
            placeholder="e.g. 0100 123 4567"
            required
          />
        </div>

        <div>
          <label className="mb-2 block text-xs font-extrabold uppercase tracking-[0.18em] text-muted">Message</label>
          <textarea
            value={message}
            onChange={(event) => setMessage(event.target.value)}
            rows={4}
            className="w-full rounded-2xl border border-border bg-white/85 px-4 py-3 outline-none transition focus:border-brand"
            placeholder="Tell us what kind of follow-up you need."
          />
        </div>

        <button
          type="submit"
          disabled={loading || propertyStatus === "sold_out"}
          className="button-primary w-full disabled:cursor-not-allowed disabled:opacity-60"
        >
          {loading ? "Submitting..." : "Submit Inquiry"}
        </button>

        {error && <p className="rounded-2xl bg-danger/8 px-4 py-3 text-sm font-semibold text-danger">{error}</p>}
      </form>
    </div>
  );
}
