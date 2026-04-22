type LoadingScreenProps = {
  eyebrow?: string;
  title?: string;
  description?: string;
  variant?: "default" | "workspace";
  container?: "main" | "div";
  overlay?: boolean;
};

export function LoadingScreen({
  eyebrow = "جاري التحميل",
  title = "نجهز الصفحة لك الآن",
  description = "يتم تحميل المحتوى وتجهيز البيانات خلال لحظات.",
  variant = "default",
  container = "main",
  overlay = false,
}: LoadingScreenProps) {
  const Container = container;
  const shellClassName = overlay
    ? "loading-screen-overlay"
    : variant === "workspace"
      ? "sales-workspace-shell py-10 md:py-14"
      : "relative overflow-hidden py-16 md:py-24";

  return (
    <Container className={shellClassName}>
      <section className={overlay ? "shell w-full" : "shell"}>
        <div className="loading-screen-frame glass-card rounded-[2rem] p-6 md:rounded-[2.5rem] md:p-10">
          <div className="loading-screen-orb loading-screen-orb-primary" />
          <div className="loading-screen-orb loading-screen-orb-secondary" />

          <div className="relative z-10 grid gap-8 lg:grid-cols-[minmax(0,1.15fr)_280px] lg:items-center">
            <div>
              <p className="eyebrow">{eyebrow}</p>
              <h1 className="section-title mt-5 text-4xl leading-tight text-foreground md:text-6xl">
                {title}
              </h1>
              <p className="mt-5 max-w-2xl text-base leading-8 text-muted md:text-lg">
                {description}
              </p>

              <div className="mt-8 flex flex-wrap gap-3">
                <span className="loading-chip">تحديث الواجهة</span>
                <span className="loading-chip">مزامنة البيانات</span>
                <span className="loading-chip">تقارير جاهزة حالاً</span>
              </div>
            </div>

            <div className="relative mx-auto flex w-full max-w-[280px] items-center justify-center">
              <div className="loading-screen-pulse-ring" />
              <div className="loading-screen-pulse-ring loading-screen-pulse-ring-delayed" />
              <div className="loading-screen-core">
                <div className="loading-screen-bars" aria-hidden="true">
                  <span />
                  <span />
                  <span />
                </div>
                <span className="text-sm font-bold tracking-[0.3em] text-brand-strong uppercase">
                  loading
                </span>
              </div>
            </div>
          </div>
        </div>
      </section>
    </Container>
  );
}
