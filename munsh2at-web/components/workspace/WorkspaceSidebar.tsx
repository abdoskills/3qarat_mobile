"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

import { WorkspaceLogoutButton } from "@/components/workspace/WorkspaceLogoutButton";

type WorkspaceRole = "admin" | "sales";

type WorkspaceSidebarProps = {
  role: WorkspaceRole;
};

const salesLinks = [
  { href: "/sales", label: "لوحة المبيعات", icon: "01" },
  { href: "/sales/apartments/new", label: "إضافة عقار", icon: "02" },
  { href: "/sales/properties", label: "العقارات", icon: "03" },
  { href: "/sales/activity", label: "النشاط", icon: "04" },
  { href: "/sales/reports/monthly", label: "التقرير الشهري", icon: "05" },
];

const adminLinks = [
  { href: "/admin", label: "لوحة الإدارة", icon: "01" },
  { href: "/admin/apartments/new", label: "إضافة عقار", icon: "02" },
  { href: "/admin/properties", label: "العقارات", icon: "03" },
  { href: "/admin/activity", label: "النشاط", icon: "04" },
  { href: "/admin/reports/monthly", label: "التقرير الشهري", icon: "05" },
  { href: "/admin/users", label: "المستخدمون", icon: "06" },
];

export function WorkspaceSidebar({ role }: WorkspaceSidebarProps) {
  const pathname = usePathname();
  const links = role === "admin" ? adminLinks : salesLinks;
  const title = role === "admin" ? "لوحة التحكم" : "مساحة المبيعات";
  const subtitle = role === "admin"
    ? "كل أدوات الإدارة والمبيعات في مكان واحد."
    : "روابط المبيعات المتاحة لحسابك.";

  return (
    <aside className="rounded-[1.25rem] border border-[rgba(44,44,44,0.08)] bg-white p-3 shadow-[0_18px_45px_rgba(15,23,42,0.06)] lg:rounded-[1.5rem] lg:p-4 lg:min-h-[calc(100vh-2rem)]">
      <div className="workspace-sidebar-mobile-head flex items-center justify-between gap-3 lg:hidden">
        <div className="min-w-0">
          <p className="text-[0.68rem] font-black text-neutral-500">منشآت العقارية</p>
          <h2 className="truncate text-lg font-semibold text-neutral-900">{title}</h2>
        </div>
        <WorkspaceLogoutButton role={role} />
      </div>

      <div className="workspace-sidebar-desktop-card hidden rounded-[1.1rem] border border-dashed border-[rgba(31,41,55,0.18)] bg-[linear-gradient(180deg,#ffffff,#faf8f3)] p-4 lg:block">
        <p className="text-xs font-black text-neutral-500">منشآت العقارية</p>
        <h2 className="mt-2 text-2xl font-semibold text-neutral-900">{title}</h2>
        <p className="mt-2 text-sm leading-6 text-neutral-500">{subtitle}</p>
      </div>

      <nav className="workspace-sidebar-nav mt-3 flex gap-2 overflow-x-auto pb-1 lg:mt-4 lg:grid lg:grid-cols-1 lg:overflow-visible lg:pb-0">
        {links.map((item) => {
          const isActive = pathname === item.href || (item.href !== "/sales" && item.href !== "/admin" && pathname.startsWith(item.href));

          return (
            <Link
              key={item.href}
              href={item.href}
              prefetch
              className={[
                "flex shrink-0 items-center gap-2 rounded-[1rem] border px-3 py-2.5 text-sm font-semibold transition lg:gap-3 lg:px-4 lg:py-3",
                isActive
                  ? "border-[rgba(35,68,61,0.18)] bg-[rgba(35,68,61,0.08)] text-neutral-950"
                  : "border-transparent text-neutral-700 hover:border-[rgba(31,41,55,0.08)] hover:bg-[rgba(248,246,240,0.9)] hover:text-neutral-950",
              ].join(" ")}
            >
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-[rgba(31,41,55,0.08)] bg-[rgba(248,246,240,0.92)] text-xs font-black text-neutral-500">
                {item.icon}
              </span>
              <span>{item.label}</span>
            </Link>
          );
        })}
      </nav>

      <div className="workspace-sidebar-desktop-logout mt-4 hidden lg:block">
        <WorkspaceLogoutButton role={role} />
      </div>
    </aside>
  );
}
