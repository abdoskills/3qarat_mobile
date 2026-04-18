export default function Loading() {
  return (
    <main className="shell py-20">
      <div className="glass-card rounded-[2.5rem] p-10 md:p-14">
        <p className="eyebrow">Loading</p>
        <h1 className="section-title mt-5 text-5xl text-foreground md:text-7xl">
          Preparing the next view.
        </h1>
        <p className="mt-6 max-w-3xl text-base leading-8 text-muted">
          We&apos;re fetching the latest property data for you.
        </p>
      </div>
    </main>
  );
}
