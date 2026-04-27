"use client";

import { useRouter } from "next/navigation";

type WorkspaceLogoutButtonProps = {
  role: "admin" | "sales";
};

export function WorkspaceLogoutButton({ role }: WorkspaceLogoutButtonProps) {
  const router = useRouter();
  const endpoint = role === "admin" ? "/api/admin/session" : "/api/sales/session";
  const loginPath = role === "admin" ? "/admin/login" : "/sales/login";

  async function handleLogout() {
    await fetch(endpoint, {
      method: "DELETE",
    });

    router.push(loginPath);
    router.refresh();
  }

  return (
    <button type="button" onClick={handleLogout} className="sales-pill-link w-full">
      تسجيل الخروج
    </button>
  );
}
