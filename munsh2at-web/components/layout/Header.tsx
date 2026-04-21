import Link from "next/link";

const navItems = [
  { href: "/", label: "الرئيسية" },
  { href: "/properties", label: "العقارات" },
  { href: "/sales", label: "المبيعات" },
  { href: "/admin", label: "الإدارة" },
  { href: "/about", label: "من نحن" },
  { href: "/contact", label: "تواصل معنا" },
];

export function Header() {
  return (
    <header className="sticky top-0 z-40 border-b border-border/70 bg-[rgba(248,243,235,0.85)] backdrop-blur-xl">
      <div className="shell flex h-20 items-center justify-between gap-6">
        <Link href="/" className="flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-full bg-brand text-white shadow-lg shadow-brand/20">
            <span className="font-serif text-2xl font-semibold">M</span>
          </div>
          <div>
            <p className="font-serif text-2xl font-semibold leading-none text-foreground">منشآت</p>
            <p className="text-[0.68rem] tracking-[0.22em] text-muted">العقارية</p>
          </div>
        </Link>

        <nav className="hidden items-center gap-8 md:flex">
          {navItems.map((item) => (
            <Link key={item.href} href={item.href} className="text-sm font-semibold text-muted transition-colors hover:text-foreground">
              {item.label}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-3">
          <Link href="/admin" className="button-secondary hidden md:inline-flex">
            لوحة الإدارة
          </Link>
          <Link href="/sales" className="button-secondary hidden md:inline-flex">
            لوحة المبيعات
          </Link>
          <Link href="/contact" className="button-primary">
            تواصل مع المبيعات
          </Link>
        </div>
      </div>
    </header>
  );
}
