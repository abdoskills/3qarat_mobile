export default function ContactPage() {
  return (
    <main className="shell py-20">
      <div className="grid gap-8 md:grid-cols-[1.05fr_0.95fr]">
        <div className="glass-card rounded-[2.5rem] p-10 md:p-14">
          <p className="eyebrow">Contact</p>
          <h1 className="section-title mt-5 text-5xl text-foreground md:text-7xl">Talk to the team behind the listings.</h1>
          <p className="mt-6 text-base leading-8 text-muted">
            Reach the sales desk directly for viewings, availability checks, or a guided shortlist based on your requirements.
          </p>
        </div>

        <div className="glass-card rounded-[2.5rem] p-10">
          <div className="space-y-6">
            <div>
              <p className="text-xs font-extrabold uppercase tracking-[0.18em] text-muted">Office</p>
              <p className="mt-2 text-xl font-bold text-foreground">New Cairo, Cairo</p>
            </div>
            <div>
              <p className="text-xs font-extrabold uppercase tracking-[0.18em] text-muted">Phone</p>
              <p className="mt-2 text-xl font-bold text-foreground">+20 111 111 1111</p>
            </div>
            <div>
              <p className="text-xs font-extrabold uppercase tracking-[0.18em] text-muted">Email</p>
              <p className="mt-2 text-xl font-bold text-foreground">sales@munsh2at.com</p>
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}
