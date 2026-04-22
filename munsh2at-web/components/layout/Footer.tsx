import Link from "next/link";

export function Footer() {
  return (
    <footer className="border-t border-border/80 bg-[rgba(31,22,12,0.98)] text-[#f8f1df]">
      <div className="shell grid gap-10 py-12 sm:py-14 md:grid-cols-[1.6fr_1fr_1fr]">
        <div className="space-y-4">
          <p className="eyebrow bg-white/8 text-brand-soft">منشآت العقارية</p>
          <h2 className="font-serif text-2xl font-semibold leading-tight sm:text-3xl">
            عقارات مختارة بعناية وتجربة عرض احترافية تناسب الباحث الجاد.
          </h2>
          <p className="max-w-xl text-sm leading-7 text-[#dccdaf]">
            صُممت المنصة لتمنح الباحث عن العقار تجربة عربية واضحة، وتساعد فرق المبيعات على متابعة أسرع وأكثر دقة عبر كل نقطة تواصل.
          </p>
        </div>

        <div>
          <h3 className="mb-4 text-sm font-extrabold tracking-[0.18em] text-brand-soft">استكشف</h3>
          <div className="flex flex-col gap-3 text-sm text-[#e8dcc6]">
            <Link href="/">الرئيسية</Link>
            <Link href="/properties">العقارات</Link>
            <Link href="/about">من نحن</Link>
            <Link href="/contact">تواصل معنا</Link>
          </div>
        </div>

        <div>
          <h3 className="mb-4 text-sm font-extrabold tracking-[0.18em] text-brand-soft">بيانات التواصل</h3>
          <div className="space-y-3 text-sm text-[#e8dcc6]">
            <p>القاهرة الجديدة، القاهرة</p>
            <p dir="ltr">+20 111 111 1111</p>
            <p>sales@munsh2at.com</p>
          </div>
        </div>
      </div>
    </footer>
  );
}
