import { configureStore, createSlice } from "@reduxjs/toolkit";
import type { PayloadAction } from "@reduxjs/toolkit";

export type Entity = Record<string, unknown>;
export type EntityWithId = Entity & { id?: number | string };

export type RootData = Record<string, EntityWithId[] | undefined>;

function isPlainObject(v: unknown): v is Record<string, unknown> {
  return v !== null && typeof v === "object" && !Array.isArray(v);
}

function deepMerge(
  target: Record<string, unknown>,
  patch: Partial<Record<string, unknown>>
): Record<string, unknown> {
  const out: Record<string, unknown> = { ...target };

  for (const k of Object.keys(patch)) {
    const pv = patch[k];
    const tv = target[k];

    if (isPlainObject(tv) && isPlainObject(pv)) {
      out[k] = deepMerge(
        tv as Record<string, unknown>,
        pv as Record<string, unknown>
      );
    } else {
      out[k] = pv;
    }
  }

  return out;
}

const initialState: RootData = {};

const dataSlice = createSlice({
  name: "data",
  initialState,
  reducers: {
    updateEntity(
      state,
      action: PayloadAction<{
        entity: string;
        id: number | string;
        patch: Record<string, unknown>;
      }>
    ) {
      const { entity, id, patch } = action.payload;

      if (!Array.isArray(state[entity])) {
        state[entity] = [];
      }

      const list = state[entity] as EntityWithId[];

      const idx = list.findIndex((x) => x && x.id === id);
      if (idx >= 0) {
        const merged = deepMerge(list[idx] as Record<string, unknown>, patch);
        list[idx] = merged as EntityWithId;
      } else {
        const newItem: EntityWithId = {
          id,
          ...(patch as Record<string, unknown>),
        };
        list.push(newItem);
      }
    },

    setEntityData(
      state,
      action: PayloadAction<{
        entity: string;
        data: EntityWithId[];
      }>
    ) {
      const { entity, data } = action.payload;
      state[entity] = data;
    },

    removeEntity(state, action: PayloadAction<{ entity: string }>) {
      const { entity } = action.payload;
      delete state[entity];
    },
  },
});

export const { updateEntity, setEntityData, removeEntity } = dataSlice.actions;

export const store = configureStore({
  reducer: {
    data: dataSlice.reducer,
  },
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
