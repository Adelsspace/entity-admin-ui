import { useCallback } from "react";
import Button from "../ui/Button";

export type BooleanFilterProps = {
  label: string;
  value: null | boolean;
  onChange: (v: null | boolean) => void;
};

export default function BooleanFilter({
  label,
  value,
  onChange,
}: BooleanFilterProps) {
  const onTrue = useCallback(
    () => onChange(value === true ? null : true),
    [onChange, value]
  );
  const onFalse = useCallback(
    () => onChange(value === false ? null : false),
    [onChange, value]
  );

  return (
    <div>
      <div className="block text-sm">{label}</div>
      <div className="flex items-center gap-2 mt-1">
        <Button
          type="button"
          variant={value === true ? "primary" : "default"}
          onClick={onTrue}
          aria-pressed={value === true}
        >
          True
        </Button>

        <Button
          type="button"
          variant={value === false ? "primary" : "default"}
          onClick={onFalse}
          aria-pressed={value === false}
        >
          False
        </Button>
      </div>
    </div>
  );
}
