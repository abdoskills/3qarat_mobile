"use client";

import { useRouter } from "next/navigation";

export function SalesLogoutButton() {
  const router = useRouter();

  async function handleLogout() {
    await fetch("/api/sales/session", {
      method: "DELETE",
    });

    router.push("/sales/login");
    router.refresh();
  }

  return (
    <button type="button" onClick={handleLogout} className="sales-pill-link">
      تسجيل الخروج
    </button>
  );
}
