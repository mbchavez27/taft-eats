type Destination = Readonly<{ address: string; reason: string }>;

const accountPage: Destination = { address: "/account", reason: "Sign in to see your account." };

/** Where someone who isn't signed in goes instead. Signing in then leads to the page they wanted. */
export const signInForAccount = "/sign-in?to=account";

/** The page someone wanted before we asked them to sign in. Only our own pages, so a link can't lead them elsewhere. */
export function readDestination(search: string): Destination | undefined {
  return new URLSearchParams(search).get("to") === "account" ? accountPage : undefined;
}

/** Whether the page they wanted turned them away because they aren't signed in. */
export function isSentToSignIn(search: string): boolean {
  return readDestination(search) !== undefined;
}
