import { useState } from "react";

export function useFilters<
  T extends Record<string, unknown> = Record<string, unknown>
>(initial?: T) {
  const [filters, setFilters] = useState<T>(() => initial ?? ({} as T));

  return {
    filters,
    setFilters,
  } as {
    filters: T;
    setFilters: React.Dispatch<React.SetStateAction<T>>;
  };
}
