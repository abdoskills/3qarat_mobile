const items = [
  {
    title: "Connected sales workflow",
    text: "Every inquiry goes straight into the backend pipeline with ownership already assigned.",
  },
  {
    title: "Luxury-led presentation",
    text: "Warm gold, clean white, and deep green accents create a premium brand presence without visual clutter.",
  },
  {
    title: "Availability you can trust",
    text: "Sold properties remain visible for credibility while the system blocks duplicate closing behavior behind the scenes.",
  },
];

export function ValueStrip() {
  return (
    <section className="shell py-6 pb-20">
      <div className="grid gap-5 md:grid-cols-3">
        {items.map((item) => (
          <div key={item.title} className="glass-card rounded-[1.8rem] p-6">
            <p className="text-xs font-extrabold uppercase tracking-[0.18em] text-brand-strong">Built for momentum</p>
            <h3 className="mt-4 font-serif text-3xl text-foreground">{item.title}</h3>
            <p className="mt-3 text-sm leading-7 text-muted">{item.text}</p>
          </div>
        ))}
      </div>
    </section>
  );
}
