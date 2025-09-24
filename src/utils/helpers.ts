export function get<T = unknown>(
  obj: T | null | undefined,
  path: string
): unknown | undefined {
  if (!path) return undefined;
  const parts = path.split(".");
  let cur: unknown = obj;

  for (const p of parts) {
    if (cur == null) return undefined;
    if (typeof cur === "object") {
      cur = (cur as Record<string, unknown>)[p];
    } else {
      return undefined;
    }
  }

  return cur;
}

export function set<
  T extends Record<string, unknown> = Record<string, unknown>
>(obj: T, path: string, value: unknown): T {
  const parts = path.split(".");

  let cur: Record<string, unknown> = obj as Record<string, unknown>;

  for (let i = 0; i < parts.length - 1; i++) {
    const p = parts[i];
    const next = cur[p];

    if (next == null || typeof next !== "object") {
      cur[p] = {};
    }

    cur = cur[p] as Record<string, unknown>;
  }

  cur[parts[parts.length - 1]] = value;
  return obj;
}
