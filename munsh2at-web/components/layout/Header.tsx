"use client";

import Link from "next/link";
import { useState } from "react";

const navItems = [
  { href: "/", label: "الرئيسية" },
  { href: "/properties", label: "العقارات" },
  { href: "/sales", label: "المبيعات" },
  { href: "/admin", label: "الإدارة" },
  { href: "/about", label: "من نحن" },
  { href: "/contact", label: "تواصل معنا" },
];

export function Header() {
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 border-b border-border/70 bg-[rgba(248,243,235,0.9)] backdrop-blur-xl">
      <div className="shell py-3 md:py-4">
        <div className="flex items-center justify-between gap-3">
          <Link href="/" className="flex min-w-0 items-center gap-3" onClick={() => setMenuOpen(false)}>
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-brand text-white shadow-lg shadow-brand/20 sm:h-11 sm:w-11">
              <span className="font-serif text-xl font-semibold sm:text-2xl">M</span>
            </div>
            <div className="min-w-0">
              <p className="truncate font-serif text-xl font-semibold leading-none text-foreground sm:text-2xl">منشآت</p>
              <p className="text-[0.62rem] tracking-[0.22em] text-muted sm:text-[0.68rem]">العقارية</p>
            </div>
          </Link>

          <nav className="hidden items-center gap-6 lg:flex">
            {navItems.map((item) => (
              <Link key={item.href} href={item.href} className="text-sm font-semibold text-muted transition-colors hover:text-foreground">
                {item.label}
              </Link>
            ))}
          </nav>

          <div className="hidden items-center gap-3 md:flex">
            <Link href="/admin" className="button-secondary">
              لوحة الإدارة
            </Link>
            <Link href="/sales" className="button-secondary">
              لوحة المبيعات
            </Link>
            <Link href="/contact" className="button-primary">
              تواصل مع المبيعات
            </Link>
          </div>

          <button
            type="button"
            onClick={() => setMenuOpen((current) => !current)}
            className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-border bg-white/70 text-foreground md:hidden"
            aria-label={menuOpen ? "إغلاق القائمة" : "فتح القائمة"}
            aria-expanded={menuOpen}
          >
            <span className="text-lg leading-none">{menuOpen ? "×" : "☰"}</span>
          </button>
        </div>

        {menuOpen && (
          <div className="mt-3 rounded-[1.75rem] border border-white/60 bg-white/85 p-4 shadow-[0_18px_44px_rgba(41,28,8,0.12)] md:hidden">
            <nav className="grid gap-2">
              {navItems.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  className="rounded-2xl px-4 py-3 text-sm font-semibold text-foreground transition hover:bg-surface-strong/70"
                  onClick={() => setMenuOpen(false)}
                >
                  {item.label}
                </Link>
              ))}
            </nav>

            <div className="mt-4 grid gap-2 sm:grid-cols-2">
              <Link href="/admin" className="button-secondary w-full" onClick={() => setMenuOpen(false)}>
                لوحة الإدارة
              </Link>
              <Link href="/sales" className="button-secondary w-full" onClick={() => setMenuOpen(false)}>
                لوحة المبيعات
              </Link>
            </div>

            <Link href="/contact" className="button-primary mt-3 w-full" onClick={() => setMenuOpen(false)}>
              تواصل مع المبيعات
            </Link>
          </div>
        )}
      </div>
    </header>
  );
}
