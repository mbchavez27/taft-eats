import { useRouteLoaderData } from "react-router";

export type Account = Readonly<{
  /** Theirs for good, also after a new name. In links and on everything they post, so it never tells their email. */
  id: string;
  name: string;
  email: string;
  /** How they sign in. */
  method: "Google" | "Email";
  /** A few words about them. */
  bio?: string | undefined;
  /** What their school badge says. Only once the email is confirmed. */
  school?: string | undefined;
}>;

/** Who is signed in, or nobody. Only decides what to show: the server checks every change itself. */
export function useAccount(): Account | undefined {
  // The root loader asks our server. It has nothing when that failed.
  const root = useRouteLoaderData<Readonly<{ account?: Account }>>("root");
  return root?.account;
}
