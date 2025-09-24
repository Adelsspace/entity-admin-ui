import React, { useMemo } from "react";

export type Column<T = Record<string, unknown>> = {
  header: React.ReactNode;
  accessor: string;
  render?: (v: unknown, r: T) => React.ReactNode;
};

export function useColumns<T extends Record<string, unknown>>(
  data?: T[],
  explicit?: Column<T>[]
): Column<T>[] {
  const first =
    data && data.length > 0 ? (data[0] as Record<string, unknown>) : undefined;

  const signature = useMemo(() => {
    if (!first) return "";
    const parts: string[] = [];

    for (const key of Object.keys(first)) {
      const val = first[key];
      if (val != null && typeof val === "object" && !Array.isArray(val)) {
        const subKeys = Object.keys(val as Record<string, unknown>).sort();
        parts.push(`${key}:{${subKeys.join(",")}}`);
      } else {
        parts.push(key);
      }
    }

    return parts.join("|");
  }, [first]);

  return useMemo<Column<T>[]>(() => {
    if (explicit && explicit.length) return explicit;
    if (!signature) return [];

    const cols: Column<T>[] = [];
    const parts = signature.split("|").filter(Boolean);

    for (const p of parts) {
      const nestedMatch = p.match(/^([^:]+):\{(.+)\}$/);
      if (nestedMatch) {
        const key = nestedMatch[1];
        const inner = nestedMatch[2];
        const subs = inner.split(",").filter(Boolean);
        for (const sub of subs) {
          cols.push({ header: `${key}.${sub}`, accessor: `${key}.${sub}` });
        }
      } else {
        cols.push({ header: p, accessor: p });
      }
    }

    return cols;
  }, [explicit, signature]);
}
