import { createTabStore, useTabValue } from "~/lib/tab-store";

export type Account = Readonly<{
  /** Theirs for good, also after a new name. In links and on everything they post, so it must never tell their email. */
  id: string;
  name: string;
  email: string;
  /** How they sign in. */
  method: "Google" | "Email";
  /** A few words about them. */
  bio?: string | undefined;
  /** What their school badge says. The backend must confirm the email is theirs before giving one. */
  school?: string | undefined;
}>;

/** Before they have an id. */
export type NewAccount = Omit<Account, "id">;

const current = "current";
const accounts = createTabStore<Account>();
/** Everyone who signed in since the page was loaded, by email. */
const knownAccounts = createTabStore<Account>();

function keep(account: Account) {
  knownAccounts.set(account.email.toLowerCase(), account);
  accounts.set(current, account);
}

/** Who is signed in, or nobody. Only decides what to show: the backend must check every change itself. */
export function useAccount(): Account | undefined {
  return useTabValue(accounts, current);
}

/** For routes, which can't use hooks. Nobody on the server, until there is a backend to remember people. */
export function isSignedIn(): boolean {
  return accounts.get(current) !== undefined;
}

/** Believes whoever it gets, until there is a backend to check. The same email is always the same person. The backend must give out the real ids. */
export function signInAs(details: NewAccount) {
  const known = knownAccounts.get(details.email.toLowerCase());
  keep(known ? { ...known, method: details.method } : { ...details, id: `student-${knownAccounts.all().length + 1}` });
}

/** What everyone may see of someone who signed in here. Never the email or how they sign in. */
export function findPublicProfile(id: string): Pick<Account, "id" | "name" | "bio" | "school"> | undefined {
  const account = knownAccounts.all().find((known) => known.id === id);
  return account && { id, name: account.name, bio: account.bio, school: account.school };
}

/** Changes what people can edit themselves. Does nothing when nobody is signed in. */
export function updateAccount(changes: Pick<Account, "name" | "bio">) {
  const account = accounts.get(current);
  if (account) keep({ ...account, ...changes });
}

export function signOut() {
  accounts.set(current, undefined);
}
