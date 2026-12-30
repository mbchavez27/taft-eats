import { useSyncExternalStore } from "react";

type TabStore<T> = Readonly<{
  get: (key: string) => T | undefined;
  /** Without a value, it forgets the key. */
  set: (key: string, value: T | undefined) => void;
  subscribe: (listener: () => void) => () => void;
}>;

/** Keeps things in this browser tab until a reload. Never for what other people should see, which belongs on our server. Never set one on the server, where everyone would share it. */
export function createTabStore<T>(): TabStore<T> {
  const values = new Map<string, T>();
  const listeners = new Set<() => void>();
  return {
    get: (key) => values.get(key),
    set(key, value) {
      if (value === undefined) values.delete(key);
      else values.set(key, value);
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
