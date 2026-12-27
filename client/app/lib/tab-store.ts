import { useSyncExternalStore } from "react";

type TabStore<T> = Readonly<{
  get: (key: string) => T | undefined;
  /** Everything in it, the last change at the end. */
  all: () => readonly T[];
  /** Without a value, it forgets the key. */
  set: (key: string, value: T | undefined) => void;
  subscribe: (listener: () => void) => () => void;
}>;

/** Keeps things in this browser tab until a reload. Only for what the backend will save later. Never set one on the server, where everyone would share it. */
export function createTabStore<T>(): TabStore<T> {
  const values = new Map<string, T>();
  // Only a new list after a change, or React would never stop rendering.
  let list: readonly T[] = [];
  const listeners = new Set<() => void>();
  return {
    get: (key) => values.get(key),
    all: () => list,
    set(key, value) {
      values.delete(key);
      if (value !== undefined) values.set(key, value);
      list = [...values.values()];
      listeners.forEach((listener) => listener());
    },
    subscribe(listener) {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
  };
}

/** What a store has for a key, always up to date. Nothing on the server and in the first render. */
export function useTabValue<T>(store: TabStore<T>, key: string): T | undefined {
  return useSyncExternalStore(
    store.subscribe,
    () => store.get(key),
    () => undefined,
  );
}

const nothing: readonly never[] = [];

/** Everything in a store, always up to date. Nothing on the server and in the first render. */
export function useTabValues<T>(store: TabStore<T>): readonly T[] {
  return useSyncExternalStore(store.subscribe, store.all, () => nothing);
}
