import React, { useCallback } from "react";

export type TextFilterProps = {
  label: string;
  value: string;
  onChange: (v: string) => void;
  placeholder?: string;
};

export default function TextFilter({
  label,
  value,
  onChange,
  placeholder,
}: TextFilterProps) {
  const handle = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => onChange(e.target.value),
    [onChange]
  );
  return (
    <div>
      <label className="block text-sm">{label}</label>
      <input
        className="border p-1 rounded w-full"
        value={value ?? ""}
        onChange={handle}
        placeholder={placeholder ?? `Filter ${label}`}
        aria-label={`Filter ${label}`}
      />
    </div>
  );
}
