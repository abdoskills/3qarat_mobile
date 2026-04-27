"use client";

import { useRouter } from "next/navigation";

export function ClientLogoutButton() {
  const router = useRouter();

  async function handleLogout() {
    await fetch("/api/client/session", {
      method: "DELETE",
    });

    router.push("/account/login");
    router.refresh();
  }

  return (
    <button type="button" onClick={handleLogout} className="sales-pill-link">
      تسجيل الخروج
    </button>
  );
}
