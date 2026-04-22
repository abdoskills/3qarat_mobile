import Link from "next/link";

export function Hero() {
  return (
    <section className="page-hero hero-grid relative min-h-[70vh] overflow-hidden sm:min-h-[76vh]">
      <div className="shell flex min-h-[70vh] items-center py-16 sm:min-h-[76vh] sm:py-20 md:py-28">
        <div className="relative z-10 max-w-4xl">
          <span className="eyebrow bg-white/10 text-brand-soft">تجربة عقارية راقية</span>
          <h1 className="section-title mt-5 text-4xl leading-tight text-white sm:text-5xl md:text-6xl md:leading-[1.1]">
            منصة عرض ومبيعات عقارية واضحة على كل شاشة.
          </h1>
          <p className="mt-5 max-w-3xl text-base leading-8 text-white/78 sm:text-lg md:text-2xl md:leading-10">
            تجمع منشآت بين واجهة عرض أنيقة وتجربة متابعة عملية، ليظهر كل عقار بصورة احترافية وتتحرك استفسارات العملاء بسرعة ووضوح.
          </p>
          <div className="mt-8 flex flex-col gap-3 sm:mt-10 sm:flex-row">
            <Link href="/properties" className="button-primary w-full sm:w-auto">
              استعرض العقارات
            </Link>
            <Link href="/contact" className="button-secondary w-full border-white/20 bg-white/10 text-white hover:bg-white/18 sm:w-auto">
              احجز استشارة
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
