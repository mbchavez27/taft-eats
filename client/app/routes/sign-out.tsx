import { data } from "react-router";
import { sendToApi } from "~/lib/api.server";
import { explainNotSaved, sendForm } from "~/lib/connection";
import type { Route } from "./+types/sign-out";

/** Ends the session. */
export async function action({ request }: Route.ActionArgs) {
  const answer = await sendToApi(request, "DELETE", "/sessions/current");
  // Nobody should walk away thinking they are signed out when they aren't.
  if (!answer.data.isDone) throw data(null, { status: 503 });
  return answer;
}

export async function clientAction({ serverAction }: Route.ClientActionArgs) {
  const answer = await sendForm(() => serverAction());
  if (!answer.data.isDone) explainNotSaved("No connection. You're still signed in.");
  return answer;
}
