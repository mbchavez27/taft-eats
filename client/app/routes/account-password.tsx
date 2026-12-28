import { redirect } from "react-router";
import { signInForAccount } from "~/features/account";
import { sendToApi } from "~/lib/api.server";
import { sendForm } from "~/lib/connection";
import { readBox } from "~/lib/read-box";
import type { Route } from "./+types/account-password";

/** Changes the password, and signs out every other device. */
export async function action({ request }: Route.ActionArgs) {
  const typed = await request.formData();
  const answer = await sendToApi(request, "PUT", "/me/password", { current: readBox(typed, "current"), next: readBox(typed, "next") });
  return answer.init?.status === 401 ? redirect(signInForAccount) : answer;
}

export function clientAction({ serverAction }: Route.ClientActionArgs) {
  return sendForm(() => serverAction());
}
