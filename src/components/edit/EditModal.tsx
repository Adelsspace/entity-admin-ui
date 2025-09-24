import { useCallback, useEffect, useState } from "react";
import * as Dialog from "@radix-ui/react-dialog";
import equal from "fast-deep-equal";
import { get, set } from "../../utils/helpers";
import FieldEditor from "./FieldEditor";
import {
  deepClone,
  loadLocks,
  loadEditRules,
  saveLocks,
  getLeafPaths,
  isPathLocked,
  validateField,
} from "../../utils/editModalHelpers";
import Button from "../ui/Button";

export type EntityWithId = Record<string, unknown> & { id?: number | string };

type Props = {
  entity: string;
  item: EntityWithId;
  onClose: () => void;
  onSave: (id: number | string, patch: Record<string, unknown>) => void;
};

export default function EditModal({ entity, item, onClose, onSave }: Props) {
  const [local, setLocal] = useState<Record<string, unknown>>(() =>
    deepClone(item)
  );
  const [locks, setLocks] = useState<string[]>(() => loadLocks(entity));
  const [rules, setRules] = useState<Record<string, unknown>>(() =>
    loadEditRules(entity)
  );
  const [errors, setErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    setLocal(deepClone(item));
    setLocks(loadLocks(entity));
    setRules(loadEditRules(entity));
    setErrors({});
  }, [item, entity]);

  const setField = useCallback((path: string, value: unknown) => {
    setLocal((prev) => {
      const copy = deepClone(prev);
      set(copy, path, value);
      return copy;
    });
    const err = validateField(value);
    setErrors((prev) => {
      const out = { ...prev };
      if (err) out[path] = err;
      else delete out[path];
      return out;
    });
  }, []);

  const isActive = Boolean(item && (item as EntityWithId)["active"]);

  const checkEditable = useCallback(
    (path: string) => {
      const r = rules?.[path] as
        | { type: "always" }
        | { type: "whenActive" }
        | { type: "whenEquals"; other: string; value: string }
        | undefined;
      if (!r) return true;
      if (r.type === "always") return true;
      if (r.type === "whenActive") return Boolean(item?.active);
      if (r.type === "whenEquals") {
        const otherVal = get(local, r.other) ?? get(item, r.other);
        return String(otherVal ?? "") === String(r.value ?? "");
      }
      return true;
    },
    [rules, item, local]
  );

  const handleSave = useCallback(() => {
    const newErrors: Record<string, string> = {};
    const allLeaf = getLeafPaths(local);

    for (const p of allLeaf) {
      if (!isActive && isPathLocked(p, locks)) continue;
      if (!checkEditable(p)) continue;
      const v = get(local, p);
      const err = validateField(v);
      if (err) newErrors[p] = err;
    }

    if (Object.keys(newErrors).length) {
      setErrors(newErrors);
      return;
    }

    const patch: Record<string, unknown> = {};
    const origPaths = getLeafPaths(item);
    const pathSet = new Set<string>([...origPaths, ...getLeafPaths(local)]);
    for (const p of Array.from(pathSet)) {
      if (!isActive && isPathLocked(p, locks)) continue;
      if (!checkEditable(p)) continue;
      const orig = get(item, p);
      const cur = get(local, p);
      if (!equal(orig, cur)) {
        set(patch, p, cur);
      }
    }

    saveLocks(entity, locks);

    const id = (item as EntityWithId).id ?? 0;
    onSave(id, patch);
  }, [item, local, locks, entity, onSave, isActive, checkEditable]);

  return (
    <Dialog.Root
      open
      onOpenChange={(v) => {
        if (!v) onClose();
      }}
    >
      <Dialog.Overlay className="fixed inset-0 bg-black/40" />
      <Dialog.Content
        className="fixed left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 bg-white p-4 rounded shadow-lg w-[95%] max-w-2xl"
        style={{ maxHeight: "calc(100vh - 120px)", overflow: "hidden" }}
      >
        <Dialog.Title className="text-lg font-semibold mb-2">
          Edit {entity} — {String((item as EntityWithId).id)}
        </Dialog.Title>

        {Object.keys(errors).length > 0 && (
          <div className="text-sm text-red-600 mb-2">
            Please fix errors before saving.
          </div>
        )}

        <div
          className="space-y-2 overflow-auto mb-4"
          style={{ maxHeight: "calc(100vh - 260px)", paddingRight: 8 }}
        >
          {Object.keys(local).map((k) => {
            const path = k;
            const val = (local as Record<string, unknown>)[k];

            if (!isActive && isPathLocked(path, locks)) return null;

            if (!checkEditable(path)) return null;

            return (
              <FieldEditor
                key={path}
                path={path}
                value={val}
                setField={setField}
                errors={errors}
                locks={locks}
                isActive={isActive}
                isFieldEditable={(p) => checkEditable(p)}
                forceDisabled={false}
              />
            );
          })}
        </div>

        <div className="mt-4 flex gap-2 justify-end">
          <Button variant="default" onClick={onClose}>
            Cancel
          </Button>
          <Button
            variant="primary"
            onClick={handleSave}
            disabled={Object.keys(errors).length > 0}
          >
            Save
          </Button>
        </div>
      </Dialog.Content>
    </Dialog.Root>
  );
}
