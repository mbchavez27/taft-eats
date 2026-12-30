import { sendToApi } from "~/lib/api.server";
import { sendForm } from "~/lib/connection";
import type { Route } from "./+types/restaurants";

/** Adds a place, which everyone sees right away. Our Go server checks everything in it. */
export async function action({ request }: Route.ActionArgs) {
  const typed: unknown = await request.json().catch(() => null);
  return sendToApi(request, "POST", "/restaurants", typed);
}

export function clientAction({ serverAction }: Route.ClientActionArgs) {
  return sendForm(() => serverAction());
}
