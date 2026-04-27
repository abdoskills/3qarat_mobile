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
          className="field-line"
        />
      </div>
      <div>
        <label className="mb-2 block text-xs font-extrabold tracking-[0.18em] text-muted">الحالة</label>
        <select
          value={status}
          onChange={(event) => onStatusChange(event.target.value)}
          className="field-line"
        >
          <option value="all">كل العقارات</option>
          <option value="available">متاح</option>
          <option value="sold_out">تم البيع</option>
        </select>
      </div>
    </div>
  );
}
