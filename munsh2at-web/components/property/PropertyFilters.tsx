"use client";

type PropertyFiltersProps = {
  search: string;
  status: string;
  onSearchChange: (value: string) => void;
  onStatusChange: (value: string) => void;
};

export function PropertyFilters({
  search,
  status,
  onSearchChange,
  onStatusChange,
}: PropertyFiltersProps) {
  return (
    <div className="glass-card grid gap-4 rounded-[1.75rem] p-4 sm:p-5 md:grid-cols-[1.6fr_0.7fr]">
      <div>
        <label className="mb-2 block text-xs font-extrabold tracking-[0.18em] text-muted">بحث</label>
        <input
          value={search}
          onChange={(event) => onSearchChange(event.target.value)}
          placeholder="ابحث باسم العقار أو الموقع"
          className="w-full rounded-2xl border border-border bg-white/80 px-4 py-3 outline-none transition focus:border-brand"
        />
      </div>
      <div>
        <label className="mb-2 block text-xs font-extrabold tracking-[0.18em] text-muted">الحالة</label>
        <select
          value={status}
          onChange={(event) => onStatusChange(event.target.value)}
          className="w-full rounded-2xl border border-border bg-white/80 px-4 py-3 outline-none transition focus:border-brand"
        >
          <option value="all">كل العقارات</option>
          <option value="available">متاح</option>
          <option value="sold_out">تم البيع</option>
        </select>
      </div>
    </div>
  );
}
