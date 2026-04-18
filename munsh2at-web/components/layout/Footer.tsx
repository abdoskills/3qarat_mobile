import Link from "next/link";

export function Footer() {
  return (
    <footer className="border-t border-border/80 bg-[rgba(31,22,12,0.98)] text-[#f8f1df]">
      <div className="shell grid gap-10 py-14 md:grid-cols-[1.6fr_1fr_1fr]">
        <div className="space-y-4">
          <p className="eyebrow bg-white/8 text-brand-soft">Munsh2at Estates</p>
          <h2 className="font-serif text-3xl font-semibold">Curated real estate with business-grade execution.</h2>
          <p className="max-w-xl text-sm leading-7 text-[#dccdaf]">
            Built for serious buyers, stronger sales follow-up, and a premium market presence across every listing touchpoint.
          </p>
        </div>

        <div>
          <h3 className="mb-4 text-sm font-extrabold uppercase tracking-[0.22em] text-brand-soft">Explore</h3>
          <div className="space-y-3 text-sm text-[#e8dcc6]">
            <Link href="/">Home</Link>
            <Link href="/properties">Properties</Link>
            <Link href="/about">About</Link>
            <Link href="/contact">Contact</Link>
          </div>
        </div>

        <div>
          <h3 className="mb-4 text-sm font-extrabold uppercase tracking-[0.22em] text-brand-soft">Contact</h3>
          <div className="space-y-3 text-sm text-[#e8dcc6]">
            <p>New Cairo, Cairo</p>
            <p>+20 111 111 1111</p>
            <p>sales@munsh2at.com</p>
          </div>
        </div>
      </div>
    </footer>
  );
}
