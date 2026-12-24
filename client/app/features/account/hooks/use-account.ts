import { createTabStore, useTabValue } from "~/lib/tab-store";

export type Account = Readonly<{ name: string }>;

const current = "current";
const accounts = createTabStore<Account>();

/** Who is signed in, or nobody. Only decides what to show: the backend must check every change itself. */
export function useAccount(): Account | undefined {
  return useTabValue(accounts, current);
}

/** Stands in for real accounts until there is a backend. */
export function signInAsSample() {
  accounts.set(current, { name: "Kai M." });
}

export function signOut() {
  accounts.set(current, undefined);
}
