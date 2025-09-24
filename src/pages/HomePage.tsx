import { useState } from "react";
import { useDispatch, useSelector, shallowEqual } from "react-redux";
import UniversalTable from "../components/UniversalTable";
import Button from "../components/ui/Button";

import type { RootState, EntityWithId } from "../store";
import { setEntityData } from "../store";

type JsonObject = Record<string, unknown>;
const defaultJson: JsonObject[] = [
  {
    id: 1,
    name: "Cat",
    active: true,
    options: { size: "XXL", amount: 1000 },
  },
  {
    id: 2,
    name: "Dog",
    active: false,
    options: { size: "L", amount: 12220 },
  },
];

export default function HomePage() {
  const dispatch = useDispatch();
  const [jsonText, setJsonText] = useState<string>(
    JSON.stringify(defaultJson, null, 2)
  );
  const [entityName, setEntityName] = useState<string>("custom");
  const [error, setError] = useState<string | null>(null);

  const dataFromStore = useSelector(
    (s: RootState) => (s.data[entityName] ?? []) as EntityWithId[],
    shallowEqual
  );

  const createTable = () => {
    setError(null);
    try {
      const parsed = JSON.parse(jsonText);
      if (!Array.isArray(parsed)) {
        setError("JSON должен быть массивом объектов");
        return;
      }
      dispatch(
        setEntityData({
          entity: entityName,
          data: parsed as unknown as EntityWithId[],
        })
      );
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : String(e));
    }
  };

  const clear = () => {
    dispatch(setEntityData({ entity: entityName, data: [] }));
    setError(null);
  };

  return (
    <div>
      <h2 className="text-2xl mb-4">Создать таблицу из JSON</h2>

      <div className="mb-4 grid grid-cols-1 gap-2">
        <label className="text-sm">Название таблицы (сущности)</label>
        <input
          className="border p-2 rounded w-48"
          value={entityName}
          onChange={(e) => setEntityName(e.target.value)}
        />
      </div>

      <div className="mb-4">
        <label className="text-sm block mb-1">
          Вставьте JSON — массив объектов
        </label>
        <textarea
          rows={10}
          className="w-full border p-2 rounded font-mono"
          value={jsonText}
          onChange={(e) => setJsonText(e.target.value)}
        />
      </div>

      <div className="flex gap-2 mb-6">
        <Button variant="primary" onClick={createTable}>
          Создать таблицу
        </Button>
        <Button variant="default" onClick={clear}>
          Удалить
        </Button>
      </div>

      {error && <div className="text-red-600 mb-4">{error}</div>}

      <div>
        <h3 className="text-lg mb-2">Table: {entityName}</h3>
        <UniversalTable
          data={dataFromStore}
          entityName={entityName}
          defaultSort={{ accessor: "id", dir: "asc" }}
        />
      </div>
    </div>
  );
}
