import Link from "next/link";

type Item = {
  href: string;
  label: string;
  icon: string;
};

const items: Item[] = [
  { href: "/sales", label: "Dashboard", icon: "01" },
  { href: "/sales/apartments/new", label: "Add Apartment", icon: "02" },
  { href: "/sales/properties", label: "Apartments", icon: "03" },
  { href: "/sales/activity", label: "Activity", icon: "04" },
  { href: "/sales/reports/monthly", label: "Monthly Report", icon: "05" },
];

export function SalesWorkspaceNav() {
  return (
    <aside className="rounded-[2rem] border border-[rgba(44,44,44,0.08)] bg-white p-4 shadow-[0_18px_45px_rgba(15,23,42,0.06)]">
      <div className="rounded-[1.5rem] border border-dashed border-[rgba(31,41,55,0.18)] bg-[linear-gradient(180deg,#ffffff,#faf8f3)] p-5">
        <p className="text-xs font-black uppercase tracking-[0.24em] text-neutral-500">Sales Notebook</p>
        <h2 className="mt-3 font-serif text-3xl font-semibold text-neutral-900">Daily workspace</h2>
        <p className="mt-2 text-sm leading-6 text-neutral-500">
          Quick movement between deals, apartments, and activity without the admin panel noise.
        </p>
      </div>

      <nav className="mt-4 space-y-2">
        {items.map((item) => (
          <Link
            key={item.href}
            href={item.href}
            className="flex items-center gap-3 rounded-[1.25rem] border border-transparent px-4 py-3 text-sm font-semibold text-neutral-700 transition hover:border-[rgba(31,41,55,0.08)] hover:bg-[rgba(248,246,240,0.9)] hover:text-neutral-950"
          >
            <span className="flex h-9 w-9 items-center justify-center rounded-full border border-[rgba(31,41,55,0.08)] bg-[rgba(248,246,240,0.92)] text-xs font-black text-neutral-500">
              {item.icon}
            </span>
            <span>{item.label}</span>
          </Link>
        ))}
      </nav>
    </aside>
  );
}
