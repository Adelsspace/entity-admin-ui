import { useCallback } from "react";

export type DateRange = { from?: string; to?: string };

export type DateRangeFilterProps = {
  label: string;
  value: DateRange;
  onChange: (v: DateRange) => void;
};

export default function DateRangeFilter({
  label,
  value,
  onChange,
}: DateRangeFilterProps) {
  const setFrom = useCallback(
    (v: string) => onChange({ ...(value ?? {}), from: v ?? undefined }),
    [onChange, value]
  );
  const setTo = useCallback(
    (v: string) => onChange({ ...(value ?? {}), to: v ?? undefined }),
    [onChange, value]
  );

  return (
    <div>
      <label className="block text-sm">{label}</label>
      <div className="flex gap-2 mt-1">
        <input
          type="date"
          value={value?.from ?? ""}
          onChange={(e) => setFrom(e.target.value)}
          className="border p-1 rounded"
          aria-label={`${label} from`}
        />
        <input
          type="date"
          value={value?.to ?? ""}
          onChange={(e) => setTo(e.target.value)}
          className="border p-1 rounded"
          aria-label={`${label} to`}
        />
      </div>
    </div>
  );
}
