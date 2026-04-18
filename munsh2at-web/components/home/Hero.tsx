import Link from "next/link";

export function Hero() {
  return (
    <section className="page-hero hero-grid relative overflow-hidden">
      <div className="shell grid gap-10 py-20 md:grid-cols-[1.1fr_0.9fr] md:items-end md:py-28">
        <div className="relative z-10 max-w-3xl">
          <span className="eyebrow bg-white/10 text-brand-soft">Gold-standard real estate</span>
          <h1 className="section-title mt-6 text-6xl leading-[0.92] text-white md:text-8xl">
            Premium property journeys, built to close with confidence.
          </h1>
          <p className="mt-6 max-w-2xl text-lg leading-8 text-white/78">
            Munsh2at pairs a refined marketplace with a disciplined sales process, so every listing feels luxurious and every inquiry moves with purpose.
          </p>
          <div className="mt-10 flex flex-col gap-4 sm:flex-row">
            <Link href="/properties" className="button-primary">
              Explore Listings
            </Link>
            <Link href="/contact" className="button-secondary border-white/20 bg-white/10 text-white hover:bg-white/18">
              Book a Consultation
            </Link>
          </div>
        </div>

        <div className="glass-card relative rounded-[2rem] p-6 text-white md:ml-auto md:max-w-md">
          <p className="text-xs font-extrabold uppercase tracking-[0.22em] text-brand-soft">What this platform does well</p>
          <div className="mt-6 space-y-5">
            <div>
              <p className="text-4xl font-black text-white">Smart listing presence</p>
              <p className="mt-2 text-sm leading-7 text-white/72">
                A polished property experience that highlights inventory quality, sales ownership, and availability clearly.
              </p>
            </div>
            <div className="grid grid-cols-2 gap-4 text-sm">
              <div className="rounded-[1.4rem] border border-white/10 bg-white/6 p-4">
                <p className="text-brand-soft">Lead-first</p>
                <p className="mt-2 font-semibold text-white">Inquiry flow connected directly to the backend pipeline.</p>
              </div>
              <div className="rounded-[1.4rem] border border-white/10 bg-white/6 p-4">
                <p className="text-brand-soft">Status-aware</p>
                <p className="mt-2 font-semibold text-white">Sold-out properties stay visible while the inquiry logic remains protected.</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
