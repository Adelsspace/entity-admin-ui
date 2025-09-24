import React, { useCallback, useEffect, useMemo } from "react";
import { get } from "../../utils/helpers";
import GenericFilter, { type GenericFilterKind } from "./GenericFilter";
import { useFilters } from "../../hooks/useFilters";

type RowLike = Record<string, unknown>;

type ColumnLike = { accessor: string; header?: React.ReactNode };

type InternalDateRange = { from?: string; to?: string };

type InternalFilters = {
  _q?: string;
  bool?: Record<string, boolean>;
  dates?: Record<string, InternalDateRange>;
  cols?: Record<string, string>;
};

function inferAccessorKind(
  accessor: string,
  data: RowLike[]
): GenericFilterKind {
  for (const row of data) {
    const v = get(row, accessor);
    if (v == null) continue;
    if (typeof v === "boolean") return "boolean";
    if (typeof v === "number") return "text";
    if (typeof v === "string") {
      if (/^\d{4}-\d{2}-\d{2}T/.test(v)) return "date";
      return "text";
    }
  }
  return "text";
}

export default function FiltersPanel({
  columns,
  data,
  onChange,
}: {
  columns: ColumnLike[];
  data: RowLike[];
  onChange: (filters: {
    _q?: string;
    bool?: Record<string, boolean>;
    dates?: Record<string, { from?: number; to?: number }>;
    cols?: Record<string, string>;
  }) => void;
}) {
  const { filters, setFilters } = useFilters({});

  const candidateAccessors = useMemo(() => {
    const acc: string[] = [];
    for (const c of columns || []) {
      if (!c || !c.accessor) continue;
      acc.push(c.accessor);
    }
    return Array.from(new Set(acc));
  }, [columns]);

  const accessorKinds = useMemo(() => {
    const map = new Map<string, GenericFilterKind>();
    for (const a of candidateAccessors) {
      map.set(a, inferAccessorKind(a, data));
    }
    return map;
  }, [candidateAccessors, data]);

  const setQuery = useCallback(
    (q: string) => {
      setFilters((prev) => {
        const prevFilters = prev as InternalFilters | undefined;
        return { ...(prevFilters ?? {}), _q: q };
      });
    },
    [setFilters]
  );

  const setBool = useCallback(
    (accessor: string, v: null | boolean) => {
      setFilters((prev) => {
        const prevFilters = prev as InternalFilters | undefined;
        const next: InternalFilters = { ...(prevFilters ?? {}) };

        const bools: Record<string, boolean> = { ...(next.bool ?? {}) };
        if (v === null) {
          delete bools[accessor];
        } else {
          bools[accessor] = v;
        }
        next.bool = Object.keys(bools).length ? bools : undefined;
        return next;
      });
    },
    [setFilters]
  );

  const setDateRange = useCallback(
    (accessor: string, range: InternalDateRange) => {
      setFilters((prev) => {
        const prevFilters = prev as InternalFilters | undefined;
        const next: InternalFilters = { ...(prevFilters ?? {}) };

        const dates: Record<string, InternalDateRange> = {
          ...(next.dates ?? {}),
        };
        const hasFrom = !!range?.from;
        const hasTo = !!range?.to;
        if (!hasFrom && !hasTo) {
          delete dates[accessor];
        } else {
          dates[accessor] = { from: range.from, to: range.to };
        }
        next.dates = Object.keys(dates).length ? dates : undefined;
        return next;
      });
    },
    [setFilters]
  );

  const setColFilter = useCallback(
    (accessor: string, value: string) => {
      setFilters((prev) => {
        const prevFilters = prev as InternalFilters | undefined;
        const next: InternalFilters = { ...(prevFilters ?? {}) };

        const cols = { ...(next.cols ?? {}) };
        const trimmed = String(value ?? "").trim();
        if (trimmed === "") {
          delete cols[accessor];
        } else {
          cols[accessor] = trimmed;
        }
        next.cols = Object.keys(cols).length ? cols : undefined;
        return next;
      });
    },
    [setFilters]
  );

  useEffect(() => {
    const out: {
      _q?: string;
      bool?: Record<string, boolean>;
      dates?: Record<string, { from?: number; to?: number }>;
      cols?: Record<string, string>;
    } = {};

    const f = filters as InternalFilters | undefined;

    if (f && typeof f._q === "string" && f._q.trim() !== "") {
      out._q = String(f._q).trim();
    }

    if (f && f.bool && typeof f.bool === "object") {
      out.bool = f.bool;
    }

    if (f && f.dates && typeof f.dates === "object") {
      const df: Record<string, { from?: number; to?: number }> = {};
      for (const k of Object.keys(f.dates)) {
        const r = f.dates[k] as InternalDateRange;
        const obj: { from?: number; to?: number } = {};
        if (r?.from) obj.from = new Date(r.from + "T00:00:00").getTime();
        if (r?.to) obj.to = new Date(r.to + "T23:59:59.999").getTime();
        if (Object.keys(obj).length) df[k] = obj;
      }
      if (Object.keys(df).length) out.dates = df;
    }

    if (f && f.cols && typeof f.cols === "object") {
      const colsOut: Record<string, string> = {};
      for (const k of Object.keys(f.cols)) {
        const v = f.cols[k];
        if (typeof v === "string" && v.trim() !== "") {
          colsOut[k] = v.trim();
        }
      }
      if (Object.keys(colsOut).length) out.cols = colsOut;
    }

    onChange(out);
  }, [filters, onChange]);

  const booleanAccessors = useMemo(
    () =>
      Array.from(accessorKinds.entries())
        .filter(([, kind]) => kind === "boolean")
        .map(([a]) => a),
    [accessorKinds]
  );

  const dateAccessors = useMemo(
    () =>
      Array.from(accessorKinds.entries())
        .filter(([, kind]) => kind === "date")
        .map(([a]) => a),
    [accessorKinds]
  );

  const textAccessors = useMemo(
    () =>
      Array.from(accessorKinds.entries())
        .filter(([, kind]) => kind === "text")
        .map(([a]) => a),
    [accessorKinds]
  );

  return (
    <div className="flex flex-col gap-4 mb-4">
      <div className="flex gap-4">
        <GenericFilter
          type="text"
          label="Search"
          value={(filters as InternalFilters | undefined)?._q ?? ""}
          onChange={setQuery}
        />
      </div>

      <div className="flex gap-6 flex-wrap">
        {booleanAccessors.length > 0 && (
          <div>
            <div className="text-sm font-medium mb-2">Boolean filters</div>
            <div className="flex flex-col gap-2">
              {booleanAccessors.map((acc) => (
                <GenericFilter
                  key={acc}
                  type="boolean"
                  label={acc}
                  value={
                    ((filters as InternalFilters | undefined)?.bool ?? {})[
                      acc
                    ] ?? null
                  }
                  onChange={(v) => setBool(acc, v)}
                />
              ))}
            </div>
          </div>
        )}

        {dateAccessors.length > 0 && (
          <div>
            <div className="text-sm font-medium mb-2">Date filters</div>
            <div className="flex  gap-2">
              {dateAccessors.map((acc) => (
                <div key={acc} className="p-2 border rounded">
                  <div className="text-sm mb-1 font-medium">{acc}</div>
                  <GenericFilter
                    type="date"
                    label="Range"
                    value={
                      ((filters as InternalFilters | undefined)?.dates ?? {})[
                        acc
                      ] ?? {}
                    }
                    onChange={(v) => setDateRange(acc, v)}
                  />
                </div>
              ))}
            </div>
          </div>
        )}

        {textAccessors.length > 0 && (
          <div>
            <div className="text-sm font-medium mb-2">Column filters</div>
            <div className="flex  gap-2">
              {textAccessors.map((acc) => (
                <div key={acc} className="p-2 border rounded">
                  <div className="text-sm mb-1 font-medium">{acc}</div>
                  <GenericFilter
                    type="text"
                    label={acc}
                    value={
                      ((filters as InternalFilters | undefined)?.cols ?? {})[
                        acc
                      ] ?? ""
                    }
                    onChange={(v) => setColFilter(acc, v)}
                  />
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
