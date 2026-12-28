import { findAddedRestaurant } from "~/features/restaurants";
import { sendToApi } from "~/lib/api.server";
import { sendForm } from "~/lib/connection";
import { onlyOnThisScreen } from "~/lib/form-answer";
import { readBox } from "~/lib/read-box";
import type { Route } from "./+types/restaurant-dishes";

/** Adds a dish to the menu of a place that nobody claimed. */
export async function action({ request, params }: Route.ActionArgs) {
  const typed = await request.formData();
  return sendToApi(request, "POST", `/restaurants/${encodeURIComponent(params.restaurantId)}/dishes`, {
    name: readBox(typed, "name"),
    price: readBox(typed, "price"),
    groupName: readBox(typed, "groupName"),
    description: readBox(typed, "description"),
  });
}

export function clientAction({ params, serverAction }: Route.ClientActionArgs) {
  return sendForm(async () => (findAddedRestaurant(params.restaurantId) ? onlyOnThisScreen : serverAction()));
}
