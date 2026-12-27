import { createTabStore, useTabValue } from "~/lib/tab-store";

export type Account = Readonly<{
  name: string;
  email: string;
  /** How they sign in. */
  method: "Google" | "Email";
  /** A few words about them. */
  bio?: string | undefined;
  /** What their school badge says. The backend must confirm the email is theirs before giving one. */
  school?: string | undefined;
}>;

const current = "current";
const accounts = createTabStore<Account>();

/** Who is signed in, or nobody. Only decides what to show: the backend must check every change itself. */
export function useAccount(): Account | undefined {
  return useTabValue(accounts, current);
}

/** For routes, which can't use hooks. Nobody on the server, until there is a backend to remember people. */
export function isSignedIn(): boolean {
  return accounts.get(current) !== undefined;
}

/** Believes whoever it gets, until there is a backend to check. */
export function signInAs(account: Account) {
  accounts.set(current, account);
}

/** Changes what people can edit themselves. Does nothing when nobody is signed in. */
export function updateAccount(changes: Pick<Account, "name" | "bio">) {
  const account = accounts.get(current);
  if (account) accounts.set(current, { ...account, ...changes });
}

export function signOut() {
  accounts.set(current, undefined);
}
