import { data } from "react-router";
import { sendToApi } from "~/lib/api.server";
import { sendForm } from "~/lib/connection";
import type { FormAnswer } from "~/lib/form-answer";
import type { Route } from "./+types/sign-in-google";

/** While developing, this signs in as a made-up student. The real site refuses that, because it would let anyone in. */
export async function action({ request }: Route.ActionArgs) {
  const answer = await sendToApi(request, "POST", "/sessions/sample");
  if (answer.init?.status !== 404) return answer;
  return data<FormAnswer>({ problem: "Google sign-in isn't available yet. Use your email instead." }, { status: 503 });
}

export function clientAction({ serverAction }: Route.ClientActionArgs) {
  return sendForm(() => serverAction());
}
