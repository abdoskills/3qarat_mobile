export default function Loading() {
  return (
    <main className="pb-20 pt-10">
      <section className="shell">
        <div className="glass-card rounded-[2.5rem] p-8 md:p-12">
          <p className="eyebrow">Loading property</p>
          <h1 className="section-title mt-4 text-5xl text-foreground md:text-7xl">
            Preparing the property details.
          </h1>
          <p className="mt-4 max-w-3xl text-base leading-8 text-muted">
            We&apos;re loading the latest details and availability.
          </p>
        </div>
      </section>
    </main>
  );
}
