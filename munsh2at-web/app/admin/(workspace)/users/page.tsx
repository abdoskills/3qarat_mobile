import type { Metadata } from "next";
import { cookies } from "next/headers";

import { AdminUsersManager } from "@/components/admin/AdminUsersManager";
import { getAdminUsers } from "@/lib/api";

export const metadata: Metadata = {
  title: "Users | Munsh2at Estates",
  description: "Create staff accounts and assign admin or sales access.",
};

export default async function AdminUsersPage() {
  const token = (await cookies()).get("admin_workspace_token")?.value;
  const users = await getAdminUsers(token);

  return <AdminUsersManager initialUsers={users} />;
}
