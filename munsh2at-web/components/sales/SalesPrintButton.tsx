"use client";

export function SalesPrintButton() {
  return (
    <button type="button" onClick={() => window.print()} className="sales-pill-link print:hidden">
      حفظ التقرير
    </button>
  );
}
