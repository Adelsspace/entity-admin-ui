import React from "react";
import {
  isoToLocalInput,
  localInputToIso,
  isPathLocked,
} from "../../utils/editModalHelpers";

export type FieldEditorProps = {
  path: string;
  value: unknown;
  setField: (path: string, value: unknown) => void;
  errors: Record<string, string>;
  locks: string[];
  isActive: boolean;
  isFieldEditable?: (path: string) => boolean;
  forceDisabled?: boolean;
};

const FieldEditorComponent: React.FC<FieldEditorProps> = ({
  path,
  value,
  setField,
  errors,
  locks,
  isActive,
  isFieldEditable,
  forceDisabled = false,
}) => {
  if (!isActive && isPathLocked(path, locks)) return null;

  const editable =
    forceDisabled === true
      ? false
      : typeof isFieldEditable === "function"
      ? isFieldEditable(path)
      : true;

  if (!editable) return null;

  if (typeof value === "boolean") {
    return (
      <label className="flex items-center gap-2">
        <input
          type="checkbox"
          checked={Boolean(value)}
          disabled={!editable}
          onChange={(e) => setField(path, e.target.checked)}
        />
        <span className="text-sm">{path}</span>
      </label>
    );
  }

  if (typeof value === "number") {
    return (
      <div>
        <label className="text-sm text-gray-600">{path}</label>
        <input
          className="w-full border p-1 rounded"
          type="number"
          value={value == null ? "" : String(value)}
          onChange={(e) => {
            const v = e.target.value === "" ? null : Number(e.target.value);
            setField(path, v);
          }}
          disabled={!editable}
        />
        {errors[path] && (
          <div className="text-xs text-red-600 mt-1">{errors[path]}</div>
        )}
      </div>
    );
  }

  if (typeof value === "string" && value.match(/^\d{4}-\d{2}-\d{2}T/)) {
    return (
      <div>
        <label className="text-sm text-gray-600">{path}</label>
        <input
          className="w-full border p-1 rounded"
          type="datetime-local"
          value={isoToLocalInput(String(value))}
          onChange={(e) => {
            const iso = localInputToIso(e.target.value);
            setField(path, iso);
          }}
          disabled={!editable}
        />
        {errors[path] && (
          <div className="text-xs text-red-600 mt-1">{errors[path]}</div>
        )}
      </div>
    );
  }

  if (Array.isArray(value)) {
    return (
      <div>
        <label className="text-sm text-gray-600">{path} (array)</label>
        <textarea
          className="w-full border p-1 rounded"
          rows={3}
          value={JSON.stringify(value, null, 2)}
          onChange={(e) => {
            try {
              const parsed = JSON.parse(e.target.value);
              setField(path, parsed);
            } catch (e) {
              console.log(e);
            }
          }}
          disabled={!editable}
        />
        {errors[path] && (
          <div className="text-xs text-red-600 mt-1">{errors[path]}</div>
        )}
      </div>
    );
  }

  if (value && typeof value === "object") {
    const obj = value as Record<string, unknown>;
    const keys = Object.keys(obj);
    if (keys.length === 0) {
      return (
        <div>
          <label className="text-sm text-gray-600">{path} (object)</label>
          <textarea
            className="w-full border p-1 rounded"
            rows={2}
            value={JSON.stringify(value ?? {}, null, 2)}
            onChange={(e) => {
              try {
                const parsed = JSON.parse(e.target.value);
                setField(path, parsed);
              } catch (e) {
                console.log(e);
              }
            }}
            disabled={!editable}
          />
          {errors[path] && (
            <div className="text-xs text-red-600 mt-1">{errors[path]}</div>
          )}
        </div>
      );
    }

    return (
      <div className="p-2 border rounded bg-gray-50">
        <div className="font-medium text-sm mb-2">{path}</div>
        <div className="flex flex-col gap-2">
          {keys.map((k) => {
            const childPath = path ? `${path}.${k}` : k;
            const childVal = (obj as Record<string, unknown>)[k];
            return (
              <FieldEditorComponent
                key={childPath}
                path={childPath}
                value={childVal}
                setField={setField}
                errors={errors}
                locks={locks}
                isActive={isActive}
                isFieldEditable={isFieldEditable}
                forceDisabled={forceDisabled}
              />
            );
          })}
        </div>
      </div>
    );
  }

  return (
    <div>
      <label className="text-sm text-gray-600">{path}</label>
      <input
        className="w-full border p-1 rounded"
        value={value == null ? "" : String(value)}
        onChange={(e) => setField(path, e.target.value)}
        disabled={!editable}
      />
      {errors[path] && (
        <div className="text-xs text-red-600 mt-1">{errors[path]}</div>
      )}
    </div>
  );
};

export default React.memo(FieldEditorComponent);
