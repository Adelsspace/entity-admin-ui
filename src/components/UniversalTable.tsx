import React, {
  useState,
  useCallback,
  useEffect,
  useRef,
  useMemo,
} from "react";
import equal from "fast-deep-equal";
import { get } from "../utils/helpers";
import EditModal from "./edit/EditModal";
import RulesModal from "./edit/RulesModal";
import { useDispatch } from "react-redux";
import { updateEntity } from "../store";
import FiltersPanel from "./filters/FiltersPanel";
import {
  TableRoot,
  TableHead,
  TableBody,
  TableHeaderCell,
  TableCell as PlainTableCell,
} from "./ui/Table";
import { useColumns } from "../hooks/useColumns";
import type { Column as HookColumn } from "../hooks/useColumns";
import Button from "./ui/Button";

type AnyRow = Record<string, unknown>;

type ColumnLocal<T = AnyRow> = {
  header: React.ReactNode;
  accessor: string;
  render?: (v: unknown, r: T) => React.ReactNode;
};

const Cell: React.FC<{ accessor: string; content: React.ReactNode }> =
  React.memo(
    function Cell({ content }) {
      return <PlainTableCell>{content}</PlainTableCell>;
    },
    (prev, next) =>
      prev.accessor === next.accessor && prev.content === next.content
  );

type RowProps = {
  row: AnyRow;
  columns: ColumnLocal<AnyRow>[];
  onEdit: (row: AnyRow) => void;
  idx: number;
};

const Row = React.memo(
  function Row({ row, columns, onEdit, idx }: RowProps) {
    const cells = columns.map((col) => {
      const val = get(row, col.accessor);
      const content =
        col.render != null
          ? col.render(val, row)
          : val == null
          ? "-"
          : typeof val === "string" && /^\d{4}-\d{2}-\d{2}T/.test(val)
          ? new Date(String(val)).toLocaleString()
          : String(val);
      return { accessor: col.accessor, content };
    });

    const keyId = (row as AnyRow).id ?? idx;

    return (
      <tr className="odd:bg-gray-50" data-rowid={String(keyId)}>
        {cells.map((c) => (
          <Cell key={c.accessor} accessor={c.accessor} content={c.content} />
        ))}
        <PlainTableCell>
          <Button variant="primary" onClick={() => onEdit(row)}>
            Edit
          </Button>
        </PlainTableCell>
      </tr>
    );
  },
  (prev, next) => {
    if (prev.columns !== next.columns) {
      if (prev.columns.length !== next.columns.length) return false;
      for (let i = 0; i < prev.columns.length; i++) {
        if (prev.columns[i].accessor !== next.columns[i].accessor) return false;
      }
    }

    if (prev.row === next.row) return true;

    const prevId = (prev.row as AnyRow)?.id;
    const nextId = (next.row as AnyRow)?.id;
    if (prevId !== nextId) return false;

    for (const col of next.columns) {
      const a = get(prev.row, col.accessor);
      const b = get(next.row, col.accessor);
      if (!equal(a, b)) return false;
    }

    return true;
  }
);

type Sort = { accessor: string; dir: "asc" | "desc" };

export default React.memo(function UniversalTable<
  T extends Record<string, unknown>
>({
  data,
  entityName,
  columns,
  defaultSort,
}: {
  data: T[];
  entityName: string;
  columns?: HookColumn<T>[];
  defaultSort?: Sort;
}) {
  const dispatch = useDispatch();

  const effectiveColumns = useColumns<T>(data, columns);

  const columnsForRows = useMemo<ColumnLocal<AnyRow>[]>(() => {
    return effectiveColumns.map((c) => ({
      header: c.header,
      accessor: c.accessor,
      render: c.render
        ? (v: unknown, r: AnyRow) => c.render!(v, r as T)
        : undefined,
    }));
  }, [effectiveColumns]);

  const [sort, setSort] = useState<Sort | undefined>(defaultSort ?? undefined);
  const [filters, setFilters] = useState<Record<string, unknown>>({});
  const [editing, setEditing] = useState<T | null>(null);

  const [rulesOpen, setRulesOpen] = useState(false);

  const prevEntityRef = useRef<string | null>(null);

  const sorted = useMemo(() => {
    if (!sort) return data;
    const { accessor, dir } = sort;
    const arr = [...data];
    arr.sort((a: T, b: T) => {
      const va = get(a as AnyRow, accessor);
      const vb = get(b as AnyRow, accessor);

      if (va == null && vb == null) return 0;
      if (va == null) return -1;
      if (vb == null) return 1;

      if (typeof va === "boolean" && typeof vb === "boolean") {
        const na = va ? 1 : 0;
        const nb = vb ? 1 : 0;
        return dir === "asc" ? na - nb : nb - na;
      }

      if (typeof va === "number" && typeof vb === "number") {
        if (va === vb) return 0;
        return dir === "asc" ? (va > vb ? 1 : -1) : va > vb ? -1 : 1;
      }

      const isIso = (v: unknown) =>
        typeof v === "string" && /^\d{4}-\d{2}-\d{2}T/.test(v);
      if (isIso(va) && isIso(vb)) {
        const ta = new Date(String(va)).getTime();
        const tb = new Date(String(vb)).getTime();
        if (ta === tb) return 0;
        return dir === "asc" ? (ta > tb ? 1 : -1) : ta > tb ? -1 : 1;
      }

      const sa = String(va);
      const sb = String(vb);
      return dir === "asc" ? sa.localeCompare(sb) : sb.localeCompare(sa);
    });

    return arr;
  }, [data, sort]);

  const filtered = useMemo(() => {
    let rows = sorted;
    if (!rows) return rows;

    const q =
      typeof filters["_q"] === "string"
        ? String(filters["_q"]).toLowerCase()
        : "";

    if (q) {
      rows = rows.filter((row) =>
        effectiveColumns.some((col) =>
          String(get(row as AnyRow, col.accessor) ?? "")
            .toLowerCase()
            .includes(q)
        )
      );
    }

    const bools = filters["bool"] as Record<string, boolean> | undefined;
    if (bools) {
      for (const acc of Object.keys(bools)) {
        const val = bools[acc];
        rows = rows.filter((r) => get(r as AnyRow, acc) === val);
      }
    }

    const dates = filters["dates"] as
      | Record<string, { from?: number; to?: number }>
      | undefined;
    if (dates) {
      for (const acc of Object.keys(dates)) {
        const { from, to } = dates[acc];
        rows = rows.filter((r) => {
          const v = get(r as AnyRow, acc);
          if (!v) return false;
          const t = new Date(String(v)).getTime();
          if (from && t < from) return false;
          if (to && t > to) return false;
          return true;
        });
      }
    }

    const colsFilters = filters["cols"] as Record<string, string> | undefined;
    if (colsFilters) {
      for (const acc of Object.keys(colsFilters)) {
        const q = String(colsFilters[acc]).toLowerCase();
        if (!q) continue;
        rows = rows.filter((r) =>
          String(get(r as AnyRow, acc) ?? "")
            .toLowerCase()
            .includes(q)
        );
      }
    }

    return rows;
  }, [sorted, filters, effectiveColumns]);

  const toggleSort = useCallback((accessor: string) => {
    setSort((prev) => {
      if (prev?.accessor === accessor) {
        return { accessor, dir: prev.dir === "asc" ? "desc" : "asc" };
      }
      return { accessor, dir: "asc" };
    });
  }, []);

  const onEditSave = useCallback(
    (id: number | string, patch: Record<string, unknown>) => {
      dispatch(updateEntity({ entity: entityName, id, patch }));
      setEditing(null);
    },
    [dispatch, entityName]
  );

  const onFiltersChange = useCallback((next: Record<string, unknown>) => {
    setFilters(next);
  }, []);

  useEffect(() => {
    if (prevEntityRef.current === entityName) return;
    prevEntityRef.current = entityName;

    setFilters((prev) => {
      if (!prev || Object.keys(prev).length === 0) return prev;
      return {};
    });

    setSort((prev) => {
      const next = defaultSort ?? undefined;
      const same =
        (prev === undefined && next === undefined) ||
        (prev !== undefined &&
          next !== undefined &&
          prev.accessor === next.accessor &&
          prev.dir === next.dir);
      return same ? prev : next;
    });
  }, [entityName, defaultSort]);

  const sampleItem = data && data.length > 0 ? (data[0] as AnyRow) : undefined;

  return (
    <div>
      <div className="flex items-start justify-between gap-4 mb-3">
        <div className="flex-1">
          <FiltersPanel
            columns={columnsForRows}
            data={data}
            onChange={onFiltersChange}
          />
        </div>

        <div className="flex-shrink-0 self-start">
          <Button
            variant="default"
            onClick={() => setRulesOpen(true)}
            title="Edit per-entity locks/rules"
          >
            Edit rules
          </Button>
        </div>
      </div>

      <TableRoot className="w-full mb-20">
        <TableHead>
          {columnsForRows.map((col) => (
            <TableHeaderCell
              key={col.accessor}
              onClick={() => toggleSort(col.accessor)}
            >
              <div className="flex items-center min-w-0 cursor-pointer">
                <div className="truncate max-w-[40ch] ">{col.header}</div>
                <div
                  aria-hidden
                  className="ml-2 w-5 flex-none text-xs text-gray-500 text-center"
                  role="img"
                >
                  {sort?.accessor === col.accessor
                    ? sort.dir === "asc"
                      ? "▲"
                      : "▼"
                    : ""}
                </div>
              </div>
            </TableHeaderCell>
          ))}
          <TableHeaderCell>Actions</TableHeaderCell>
        </TableHead>

        <TableBody>
          {filtered.map((row, idx) => (
            <Row
              key={`${entityName}-${String((row as AnyRow).id ?? idx)}`}
              row={row as AnyRow}
              columns={columnsForRows}
              onEdit={(r) => setEditing(r as T)}
              idx={idx}
            />
          ))}
        </TableBody>
      </TableRoot>

      {editing && (
        <EditModal
          entity={entityName}
          item={editing}
          onClose={() => setEditing(null)}
          onSave={onEditSave}
        />
      )}

      <RulesModal
        entity={entityName}
        sampleItem={sampleItem}
        open={rulesOpen}
        onOpenChange={(v) => setRulesOpen(v)}
      />
    </div>
  );
});
