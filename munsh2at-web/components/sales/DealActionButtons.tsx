"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

type Props = {
  dealId: number;
  status: string;
};

export function DealActionButtons({ dealId, status }: Props) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [saleAmount, setSaleAmount] = useState("");
  const [commissionRate, setCommissionRate] = useState("");
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function updateDeal(nextStatus: string) {
    const trimmedSaleAmount = saleAmount.trim();
    const trimmedCommissionRate = commissionRate.trim();

    if (nextStatus === "sold") {
      if (!trimmedSaleAmount || Number(trimmedSaleAmount) <= 0) {
        setError("Enter a valid sale amount first.");
        setMessage(null);
        return;
      }

      if (!trimmedCommissionRate || Number(trimmedCommissionRate) < 0 || Number(trimmedCommissionRate) > 100) {
        setError("Enter a commission rate between 0 and 100.");
        setMessage(null);
        return;
      }
    }

    setLoading(true);
    setMessage(null);
    setError(null);

    try {
      const response = await fetch(`/api/sales/deals/${dealId}`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          status: nextStatus,
          sale_amount: trimmedSaleAmount ? Number(trimmedSaleAmount) : undefined,
          commission_rate: trimmedCommissionRate ? Number(trimmedCommissionRate) : undefined,
        }),
      });

      const payload = await response.json().catch(() => null);

      if (!response.ok) {
        const statusMessage =
          typeof payload?.errors?.status?.[0] === "string"
            ? payload.errors.status[0]
            : null;
        const saleAmountMessage =
          typeof payload?.errors?.sale_amount?.[0] === "string"
            ? payload.errors.sale_amount[0]
            : null;
        const commissionRateMessage =
          typeof payload?.errors?.commission_rate?.[0] === "string"
            ? payload.errors.commission_rate[0]
            : null;

        throw new Error(
          statusMessage ||
            saleAmountMessage ||
            commissionRateMessage ||
            payload?.message ||
            "Failed to update deal.",
        );
      }

      setMessage(payload?.message || "Saved");
      if (nextStatus === "sold") {
        setSaleAmount("");
        setCommissionRate("");
      }
      router.refresh();
    } catch (caughtError) {
      setError(caughtError instanceof Error ? caughtError.message : "Could not save");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="space-y-2">
      {(status === "new" || status === "lost") && (
        <button type="button" disabled={loading} onClick={() => updateDeal("in_progress")} className="sales-mini-button">
          Move In Progress
        </button>
      )}

      {(status === "new" || status === "in_progress") && (
        <button type="button" disabled={loading} onClick={() => updateDeal("lost")} className="sales-mini-button sales-mini-button-danger">
          Mark Lost
        </button>
      )}

      {status === "in_progress" && (
        <div className="space-y-2 rounded-[1rem] border border-[rgba(31,41,55,0.08)] bg-[rgba(248,246,240,0.92)] p-2">
          <input
            value={saleAmount}
            onChange={(event) => setSaleAmount(event.target.value)}
            type="number"
            min="0"
            placeholder="Sale amount"
            className="sales-mini-input"
          />
          <input
            value={commissionRate}
            onChange={(event) => setCommissionRate(event.target.value)}
            type="number"
            min="0"
            max="100"
            placeholder="Commission %"
            className="sales-mini-input"
          />
          <button type="button" disabled={loading} onClick={() => updateDeal("sold")} className="sales-mini-button">
            Mark Sold
          </button>
        </div>
      )}

      {message && <p className="text-xs font-semibold text-emerald-700">{message}</p>}
      {error && <p className="text-xs font-semibold text-rose-700">{error}</p>}
    </div>
  );
}
