import TextFilter from "./TextFilter";
import BooleanFilter from "./BooleanFilter";
import DateRangeFilter from "./DateRangeFilter";

export type GenericFilterKind = "text" | "boolean" | "date";

export type GenericFilterProps =
  | ({ type: "text"; value: string; onChange: (v: string) => void } & {
      label: string;
    })
  | ({
      type: "boolean";
      value: null | boolean;
      onChange: (v: null | boolean) => void;
    } & { label: string })
  | ({
      type: "date";
      value: { from?: string; to?: string };
      onChange: (v: { from?: string; to?: string }) => void;
    } & { label: string });

export default function GenericFilter(props: GenericFilterProps) {
  if (props.type === "text")
    return (
      <TextFilter
        label={props.label}
        value={props.value}
        onChange={props.onChange}
      />
    );
  if (props.type === "boolean")
    return (
      <BooleanFilter
        label={props.label}
        value={props.value}
        onChange={props.onChange}
      />
    );
  return (
    <DateRangeFilter
      label={props.label}
      value={props.value}
      onChange={props.onChange}
    />
  );
}
