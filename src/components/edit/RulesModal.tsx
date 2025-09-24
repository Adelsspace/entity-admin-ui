import { useCallback, useEffect, useMemo, useState } from "react";
import * as Dialog from "@radix-ui/react-dialog";
import Button from "../ui/Button";
import {
  getLeafPaths,
  loadLocks,
  saveLocks,
  loadEditRules,
  saveEditRules,
  clearEditRules,
  type EditRule,
} from "../../utils/editModalHelpers";

type SampleItem = Record<string, unknown> | undefined;

export default function RulesModal({
  entity,
  sampleItem,
  open,
  onOpenChange,
}: {
  entity: string;
  sampleItem?: SampleItem;
  open: boolean;
  onOpenChange: (v: boolean) => void;
}) {
  const leafPaths = useMemo(() => getLeafPaths(sampleItem ?? {}), [sampleItem]);

  const [locks, setLocks] = useState<string[]>(() => loadLocks(entity));
  const [rules, setRules] = useState<Record<string, EditRule>>(() =>
    loadEditRules(entity)
  );

  useEffect(() => {
    setLocks(loadLocks(entity));
    setRules(loadEditRules(entity));
  }, [entity, sampleItem, open]);

  const toggleLock = useCallback((path: string) => {
    setLocks((prev) => {
      const next = prev.includes(path)
        ? prev.filter((p) => p !== path)
        : [...prev, path];
      return next;
    });
  }, []);

  const updateRule = useCallback((path: string, rule: EditRule | undefined) => {
    setRules((prev) => {
      const next = { ...(prev ?? {}) };
      if (rule == null) delete next[path];
      else next[path] = rule;
      return next;
    });
  }, []);

  const handleSave = useCallback(() => {
    saveLocks(entity, locks);
    saveEditRules(entity, rules);
    onOpenChange(false);
  }, [entity, locks, rules, onOpenChange]);

  const handleClear = useCallback(() => {
    clearEditRules(entity);
    saveLocks(entity, []);
    setRules({});
    setLocks([]);
  }, [entity]);

  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      <Dialog.Overlay className="fixed inset-0 bg-black/40" />
      <Dialog.Content className="fixed left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 bg-white p-4 rounded  w-[95%] max-w-4xl ">
        <Dialog.Title className="text-lg font-semibold mb-3">
          Rules for {entity}
        </Dialog.Title>

        <div className="mb-3 border rounded p-2 bg-gray-50">
          <div className="text-sm font-medium mb-2">
            Скрывать при active === false (locks). Общее для этой сущности.
          </div>
          <div className="text-xs text-gray-600 mb-2">
            Поля, отмеченные здесь, будут скрыты для редактирования, когда у
            записи поле active === false
          </div>
          <div className="max-h-36 overflow-auto space-y-1 flex gap-4 ">
            {leafPaths.length === 0 && (
              <div className="text-sm text-gray-500">
                No fields detected (no sample item).
              </div>
            )}
            {leafPaths.map((p) => (
              <label key={p} className="flex gap-1 cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={locks.includes(p)}
                  onChange={() => toggleLock(p)}
                  className="cursor-pointer"
                />
                <span className="text-sm truncate  ">{p}</span>
              </label>
            ))}
          </div>
        </div>

        <div className="mb-3 border rounded p-2 bg-white">
          <div className="text-sm font-medium mb-2">
            Правила редактируемости (для каждого поля)
          </div>
          <div className="text-xs text-gray-600 mb-2">
            Настройте, условие редактируемости. Правила сохраняются для каждой
            сущности отдельно.
          </div>

          <div className="max-h-80 overflow-auto ">
            {leafPaths.length === 0 && (
              <div className="p-2 text-sm text-gray-500">
                Нет полей для настройки (нет примерного элемента).
              </div>
            )}
            {leafPaths.map((p) => {
              const r = rules?.[p];
              return (
                <div key={p} className="p-2 flex flex-wrap items-center gap-2">
                  <div className="w-40 text-sm truncate">{p}</div>

                  <select
                    className="border px-2 py-1 rounded min-w-[160px] cursor-pointer"
                    value={r ? r.type : "always"}
                    onChange={(e) => {
                      const t = e.target.value as EditRule["type"];
                      if (t === "always") updateRule(p, { type: "always" });
                      else if (t === "whenActive")
                        updateRule(p, { type: "whenActive" });
                      else
                        updateRule(p, {
                          type: "whenEquals",
                          other: "",
                          value: "",
                        });
                    }}
                  >
                    <option value="always">Всегда</option>
                    <option value="whenActive">Когда active === true</option>
                    <option value="whenEquals">Когда другое поле равно</option>
                  </select>

                  {r && r.type === "whenEquals" && (
                    <>
                      <select
                        className="border px-2 py-1 rounded min-w-[160px] cursor-pointer"
                        value={r.other ?? ""}
                        onChange={(e) =>
                          updateRule(p, {
                            type: "whenEquals",
                            other: e.target.value,
                            value: r.value ?? "",
                          })
                        }
                      >
                        <option value="">— Выбрать поле —</option>
                        {leafPaths.map((op) => (
                          <option key={op} value={op}>
                            {op}
                          </option>
                        ))}
                      </select>

                      <input
                        className="border px-2 py-1 rounded w-36"
                        placeholder="value"
                        value={r.value ?? ""}
                        onChange={(e) =>
                          updateRule(p, {
                            type: "whenEquals",
                            other: r.other ?? "",
                            value: e.target.value,
                          })
                        }
                      />
                    </>
                  )}

                  <Button
                    variant="default"
                    className="ml-auto"
                    onClick={() => updateRule(p, undefined)}
                    title="Reset to default (Always)"
                  >
                    Reset
                  </Button>
                </div>
              );
            })}
          </div>

          <div className="mt-3 flex gap-2 justify-end">
            <Button variant="default" onClick={handleClear}>
              Clear rules & locks
            </Button>
            <Button variant="primary" onClick={handleSave}>
              Save
            </Button>
          </div>
        </div>

        <div className="flex justify-end mt-2">
          <Button variant="ghost" onClick={() => onOpenChange(false)}>
            Close
          </Button>
        </div>
      </Dialog.Content>
    </Dialog.Root>
  );
}
