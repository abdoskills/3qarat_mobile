import Link from "next/link";

export default function InquirySuccessPage() {
  return (
    <main className="shell py-24">
      <div className="glass-card mx-auto max-w-3xl rounded-[2.8rem] p-10 text-center md:p-14">
        <p className="eyebrow mx-auto">Inquiry received</p>
        <h1 className="section-title mt-6 text-5xl text-foreground md:text-7xl">Your request is now with the sales team.</h1>
        <p className="mx-auto mt-5 max-w-2xl text-base leading-8 text-muted">
          The lead has been sent directly into the backend pipeline and assigned to the responsible consultant. Expect a follow-up shortly.
        </p>
        <div className="mt-10 flex flex-col justify-center gap-4 sm:flex-row">
          <Link href="/properties" className="button-primary">
            Browse More Properties
          </Link>
          <Link href="/" className="button-secondary">
            Back to Home
          </Link>
        </div>
      </div>
    </main>
  );
}
