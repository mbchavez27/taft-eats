import { createTabStore, useTabValue } from "~/lib/tab-store";

export type Account = Readonly<{
  name: string;
  /** What their school badge says. The backend must confirm the email is theirs before giving one. */
  school?: string | undefined;
}>;

const current = "current";
const accounts = createTabStore<Account>();

/** Who is signed in, or nobody. Only decides what to show: the backend must check every change itself. */
export function useAccount(): Account | undefined {
  return useTabValue(accounts, current);
}

/** Believes whoever it gets, until there is a backend to check. */
export function signInAs(account: Account) {
  accounts.set(current, account);
}

export function signOut() {
  accounts.set(current, undefined);
}
