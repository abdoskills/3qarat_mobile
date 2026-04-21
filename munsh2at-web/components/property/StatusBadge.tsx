import { PropertyStatus } from "@/types/api";

export function StatusBadge({ status }: { status: PropertyStatus }) {
  return (
    <span className={`status-badge ${status}`}>
      {status === "sold_out" ? "تم البيع" : "متاح"}
    </span>
  );
}
