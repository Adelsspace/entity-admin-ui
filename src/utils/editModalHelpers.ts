export type UnknownObj = Record<string, unknown>;

export function deepClone<T>(v: T): T {
  const sc = (
    globalThis as unknown as {
      structuredClone?: <U>(x: U) => U;
    }
  ).structuredClone;

  if (typeof sc === "function") {
    return sc(v);
  }
  return JSON.parse(JSON.stringify(v));
}

export function isoToLocalInput(iso?: string): string {
  if (!iso) return "";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "";
  const tzOffset = d.getTimezoneOffset() * 60000;
  const local = new Date(d.getTime() - tzOffset);
  return local.toISOString().slice(0, 16);
}
export function localInputToIso(localValue: string): string {
  if (!localValue) return "";
  const d = new Date(localValue);
  return d.toISOString();
}

const LOCKS_KEY_PREFIX = "locks:";
export function loadLocks(entity: string): string[] {
  try {
    const raw = localStorage.getItem(LOCKS_KEY_PREFIX + entity);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed)
      ? parsed.filter((x) => typeof x === "string")
      : [];
  } catch {
    return [];
  }
}
export function saveLocks(entity: string, locks: string[]) {
  try {
    localStorage.setItem(LOCKS_KEY_PREFIX + entity, JSON.stringify(locks));
  } catch (e) {
    console.log(e);
  }
}

const EDIT_RULES_PREFIX = "editRules:";
export type EditRule =
  | { type: "always" }
  | { type: "whenActive" }
  | { type: "whenEquals"; other: string; value: string };

export function loadEditRules(entity: string): Record<string, EditRule> {
  try {
    const raw = localStorage.getItem(EDIT_RULES_PREFIX + entity);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    if (parsed && typeof parsed === "object") return parsed;
    return {};
  } catch {
    return {};
  }
}
export function saveEditRules(entity: string, rules: Record<string, EditRule>) {
  try {
    localStorage.setItem(EDIT_RULES_PREFIX + entity, JSON.stringify(rules));
  } catch (e) {
    console.log(e);
  }
}
export function clearEditRules(entity: string) {
  try {
    localStorage.removeItem(EDIT_RULES_PREFIX + entity);
  } catch (e) {
    console.log(e);
  }
}

export function getLeafPaths(obj: unknown, prefix = ""): string[] {
  if (obj == null || typeof obj !== "object" || Array.isArray(obj)) {
    return prefix === "" ? [] : [prefix];
  }
  const res: string[] = [];
  for (const k of Object.keys(obj as UnknownObj)) {
    const p = prefix ? `${prefix}.${k}` : k;
    const v = (obj as UnknownObj)[k];
    if (v == null || typeof v !== "object" || Array.isArray(v)) {
      res.push(p);
    } else {
      const child = getLeafPaths(v, p);
      if (child.length === 0) {
        res.push(p);
      } else {
        res.push(...child);
      }
    }
  }
  return res;
}

export function isPathLocked(path: string, locks: string[]) {
  for (const lock of locks) {
    if (lock === path) return true;
    if (path.startsWith(lock + ".")) return true;
  }
  return false;
}

export function validateField(value: unknown): string | null {
  if (typeof value === "string" && /^\d{4}-\d{2}-\d{2}T/.test(value)) {
    if (Number.isNaN(Date.parse(value))) return "Invalid ISO date";
    return null;
  }
  return null;
}
