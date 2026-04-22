export default function Loading() {
  return (
    <div className="space-y-6">
      <section className="sales-sheet animate-pulse">
        <div className="h-4 w-28 rounded-full bg-[rgba(31,41,55,0.08)]" />
        <div className="mt-4 h-10 w-72 rounded-full bg-[rgba(31,41,55,0.08)]" />
        <div className="mt-6 grid gap-4 md:grid-cols-4">
          {Array.from({ length: 4 }).map((_, index) => (
            <div key={index} className="h-28 rounded-[1.4rem] bg-[rgba(31,41,55,0.06)]" />
          ))}
        </div>
      </section>

      <section className="sales-sheet animate-pulse">
        <div className="h-4 w-32 rounded-full bg-[rgba(31,41,55,0.08)]" />
        <div className="mt-4 h-8 w-56 rounded-full bg-[rgba(31,41,55,0.08)]" />
        <div className="mt-6 space-y-3">
          {Array.from({ length: 4 }).map((_, index) => (
            <div key={index} className="h-20 rounded-[1.4rem] bg-[rgba(31,41,55,0.06)]" />
          ))}
        </div>
      </section>
    </div>
  );
}
