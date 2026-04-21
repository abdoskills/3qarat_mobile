import Link from "next/link";

export default function InquirySuccessPage() {
  return (
    <main className="shell py-24">
      <div className="glass-card mx-auto max-w-3xl rounded-[2.8rem] p-10 text-center md:p-14">
        <p className="eyebrow mx-auto">تم استلام الطلب</p>
        <h1 className="section-title mt-6 text-5xl text-foreground md:text-7xl">تم إرسال طلبك إلى فريق المبيعات بنجاح.</h1>
        <p className="mx-auto mt-5 max-w-2xl text-base leading-8 text-muted">
          تم تحويل الاستفسار مباشرة إلى النظام وتعيين المسؤول عنه. سيقوم الفريق بالتواصل معك قريبًا.
        </p>
        <div className="mt-10 flex flex-col justify-center gap-4 sm:flex-row">
          <Link href="/properties" className="button-primary">
            تصفح المزيد من العقارات
          </Link>
          <Link href="/" className="button-secondary">
            العودة للرئيسية
          </Link>
        </div>
      </div>
    </main>
  );
}
