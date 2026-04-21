export default function ContactPage() {
  return (
    <main className="shell py-20">
      <div className="grid gap-8 md:grid-cols-[1.05fr_0.95fr]">
        <div className="glass-card rounded-[2.5rem] p-10 md:p-14">
          <p className="eyebrow">تواصل معنا</p>
          <p className="mt-6 text-base leading-8 text-muted">
            تواصل مباشرة مع فريق المبيعات لحجز المعاينات، أو التأكد من التوفر، أو ترشيح عقارات مناسبة حسب احتياجك.
          </p>
        </div>

        <div className="glass-card rounded-[2.5rem] p-10">
          <div className="space-y-6">
            <div>
              <p className="text-xs font-extrabold tracking-[0.18em] text-muted">المكتب</p>
              <p className="mt-2 text-xl font-bold text-foreground">القاهرة الجديدة، القاهرة</p>
            </div>
            <div>
              <p className="text-xs font-extrabold tracking-[0.18em] text-muted">الهاتف</p>
              <p className="mt-2 text-xl font-bold text-foreground">+20 111 111 1111</p>
            </div>
            <div>
              <p className="text-xs font-extrabold tracking-[0.18em] text-muted">البريد الإلكتروني</p>
              <p className="mt-2 text-xl font-bold text-foreground">sales@munsh2at.com</p>
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}
