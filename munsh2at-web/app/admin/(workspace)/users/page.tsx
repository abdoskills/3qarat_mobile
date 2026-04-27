import type { Metadata } from "next";
import { cookies } from "next/headers";

import { AdminUsersManager } from "@/components/admin/AdminUsersManager";
import { getAdminUsers } from "@/lib/api";

export const metadata: Metadata = {
  title: "المستخدمون | منشآت العقارية",
  description: "إنشاء حسابات الفريق وتحديد صلاحيات الإدارة أو المبيعات.",
};

export default async function AdminUsersPage() {
  const token = (await cookies()).get("admin_workspace_token")?.value;
  const users = await getAdminUsers(token);

  return <AdminUsersManager initialUsers={users} />;
}
