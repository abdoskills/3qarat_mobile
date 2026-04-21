export default function Loading() {
  return (
    <main className="shell py-20">
      <div className="glass-card rounded-[2.5rem] p-10 md:p-14">
        <p className="eyebrow">جاري التحميل</p>
        <h1 className="section-title mt-5 text-5xl text-foreground md:text-7xl">
          يتم تجهيز الصفحة التالية.
        </h1>
        <p className="mt-6 max-w-3xl text-base leading-8 text-muted">
          نقوم الآن بجلب أحدث بيانات العقارات لك.
        </p>
      </div>
    </main>
  );
}
