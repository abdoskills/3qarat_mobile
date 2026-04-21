"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

type Props = {
  dealId: number;
  status: string;
};

const successMessages: Record<string, string> = {
  in_progress: "تم نقل الصفقة إلى قيد المتابعة بنجاح.",
  lost: "تم نقل الصفقة إلى حالة تم فقدانها بنجاح.",
  sold: "تم نقل الصفقة إلى حالة تم البيع بنجاح.",
};

export function DealActionButtons({ dealId, status }: Props) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [pendingStatus, setPendingStatus] = useState<string | null>(null);
  const [saleAmount, setSaleAmount] = useState("");
  const [commissionRate, setCommissionRate] = useState("");
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!message) {
      return undefined;
    }

    const timeout = window.setTimeout(() => setMessage(null), 3200);
    return () => window.clearTimeout(timeout);
  }, [message]);

  async function updateDeal(nextStatus: string) {
    const trimmedSaleAmount = saleAmount.trim();
    const trimmedCommissionRate = commissionRate.trim();

    if (nextStatus === "sold") {
      if (!trimmedSaleAmount || Number(trimmedSaleAmount) <= 0) {
        setError("أدخل قيمة بيع صحيحة أولًا.");
        setMessage(null);
        return;
      }

      if (!trimmedCommissionRate || Number(trimmedCommissionRate) < 0 || Number(trimmedCommissionRate) > 100) {
        setError("أدخل نسبة عمولة بين 0 و100.");
        setMessage(null);
        return;
      }
    }

    setLoading(true);
    setPendingStatus(nextStatus);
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
            "فشل تحديث الصفقة.",
        );
      }

      setMessage(payload?.message || successMessages[nextStatus] || "تم حفظ التحديث بنجاح.");
      if (nextStatus === "sold") {
        setSaleAmount("");
        setCommissionRate("");
      }
      router.refresh();
    } catch (caughtError) {
      setError(caughtError instanceof Error ? caughtError.message : "تعذر حفظ التحديث.");
    } finally {
      setLoading(false);
      setPendingStatus(null);
    }
  }

  return (
    <div className="space-y-2">
      {(status === "new" || status === "lost") && (
        <button
          type="button"
          disabled={loading}
          onClick={() => updateDeal("in_progress")}
          className={`sales-mini-button ${pendingStatus === "in_progress" ? "sales-mini-button-busy" : ""}`}
        >
          {pendingStatus === "in_progress" ? "جارٍ النقل..." : "نقل إلى قيد المتابعة"}
        </button>
      )}

      {(status === "new" || status === "in_progress") && (
        <button
          type="button"
          disabled={loading}
          onClick={() => updateDeal("lost")}
          className={`sales-mini-button sales-mini-button-danger ${pendingStatus === "lost" ? "sales-mini-button-busy" : ""}`}
        >
          {pendingStatus === "lost" ? "جارٍ النقل..." : "تم فقدانها"}
        </button>
      )}

      {status === "in_progress" && (
        <div className="space-y-2 rounded-[1rem] border border-[rgba(31,41,55,0.08)] bg-[rgba(248,246,240,0.92)] p-2">
          <input
            value={saleAmount}
            onChange={(event) => setSaleAmount(event.target.value)}
            type="number"
            min="0"
            placeholder="قيمة البيع"
            className="sales-mini-input"
          />
          <input
            value={commissionRate}
            onChange={(event) => setCommissionRate(event.target.value)}
            type="number"
            min="0"
            max="100"
            placeholder="نسبة العمولة %"
            className="sales-mini-input"
          />
          <button
            type="button"
            disabled={loading}
            onClick={() => updateDeal("sold")}
            className={`sales-mini-button ${pendingStatus === "sold" ? "sales-mini-button-busy" : ""}`}
          >
            {pendingStatus === "sold" ? "جارٍ الحفظ..." : "تم البيع"}
          </button>
        </div>
      )}

      {message && (
        <p className="rounded-2xl border border-emerald-200 bg-emerald-50 px-3 py-2 text-xs font-semibold text-emerald-700">
          {message}
        </p>
      )}
      {error && <p className="rounded-2xl border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-semibold text-rose-700">{error}</p>}
    </div>
  );
}
