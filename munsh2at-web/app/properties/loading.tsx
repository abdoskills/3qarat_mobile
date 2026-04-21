export default function Loading() {
  return (
    <main className="pb-20 pt-10">
      <section className="shell py-10">
        <div className="glass-card rounded-[2.5rem] p-8 md:p-12">
          <p className="eyebrow">جاري تحميل العقارات</p>
          <h1 className="section-title mt-4 text-5xl text-foreground md:text-7xl">
            يتم جلب أحدث العقارات.
          </h1>
          <p className="mt-4 max-w-3xl text-base leading-8 text-muted">
            صفحة العقارات ستظهر خلال لحظات.
          </p>
        </div>
      </section>
    </main>
  );
}
