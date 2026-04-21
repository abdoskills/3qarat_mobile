import Link from "next/link";

export function Hero() {
  return (
    <section className="page-hero hero-grid relative min-h-[82vh] overflow-hidden">
      <div className="shell flex min-h-[82vh] items-center py-24 md:py-32">
        <div className="relative z-10 max-w-4xl">
          <span className="eyebrow bg-white/10 text-brand-soft">تجربة عقارية راقية</span>
          <p className="mt-6 max-w-3xl text-lg leading-8 text-white/78 md:text-2xl md:leading-10">
            تجمع منشآت بين واجهة عرض أنيقة وعملية بيع منظمة، ليظهر كل عقار بصورة احترافية وتتحرك كل استفسارات العملاء بسرعة ووضوح.
          </p>
          <div className="mt-10 flex flex-col gap-4 sm:flex-row">
            <Link href="/properties" className="button-primary">
              استعرض العقارات
            </Link>
            <Link href="/contact" className="button-secondary border-white/20 bg-white/10 text-white hover:bg-white/18">
              احجز استشارة
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
