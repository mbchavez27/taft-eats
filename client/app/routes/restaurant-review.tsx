import { findAddedRestaurant } from "~/features/restaurants";
import { sendToApi } from "~/lib/api.server";
import { sendForm } from "~/lib/connection";
import { onlyOnThisScreen } from "~/lib/form-answer";
import { readBox } from "~/lib/read-box";
import type { Route } from "./+types/restaurant-review";

/** Posts a review, or replaces the one they wrote before. */
export async function action({ request, params }: Route.ActionArgs) {
  const typed = await request.formData();
  return sendToApi(request, "PUT", `/restaurants/${encodeURIComponent(params.restaurantId)}/review`, {
    stars: Number(readBox(typed, "stars")),
    text: readBox(typed, "text"),
  });
}

export function clientAction({ params, serverAction }: Route.ClientActionArgs) {
  return sendForm(async () => (findAddedRestaurant(params.restaurantId) ? onlyOnThisScreen : serverAction()));
}
