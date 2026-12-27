import { useMemo } from "react";
import { useNow } from "~/hooks/use-now";
import { createTabStore, useTabValues } from "~/lib/tab-store";
import type { AddedRestaurant } from "../domain/new-restaurant.domain";
import { openAt } from "../domain/hours.domain";
import type { Restaurant, SavedRestaurant } from "../domain/restaurant.domain";
import { addDish } from "./use-menu";

/** By restaurant id. */
const added = createTabStore<AddedRestaurant>();

/** Its dishes count as added by the same person. */
export function addRestaurant(addedBy: string, restaurant: SavedRestaurant) {
  added.set(restaurant.id, { restaurant, addedBy });
  for (const { name, items } of restaurant.menu ?? []) for (const item of items) addDish({ restaurantId: restaurant.id, groupName: name, item, addedBy });
}

/** For routes, which can't use hooks. Nothing on the server. */
export function findAddedRestaurant(id: string): SavedRestaurant | undefined {
  return added.get(id)?.restaurant;
}

/** Every place, with the ones added since the page was loaded at the end, and whether each is open now. */
export function useRestaurants(saved: readonly SavedRestaurant[]): readonly Restaurant[] {
  const more = useTabValues(added);
  return useOpenNow(useMemo(() => [...saved, ...more.map(({ restaurant }) => restaurant)], [saved, more]));
}

/** The places one person added since the page was loaded, the last one first. */
export function useYourRestaurants(yourId: string | undefined): readonly SavedRestaurant[] {
  const all = useTabValues(added);
  return all.filter(({ addedBy }) => addedBy === yourId).map(({ restaurant }) => restaurant).reverse();
}

/** The same places, with whether each is open now. */
export function useOpenNow(saved: readonly SavedRestaurant[]): readonly Restaurant[] {
  const now = useNow();
  return useMemo(() => saved.map((restaurant) => ({ ...restaurant, ...openAt(restaurant.hours, now) })), [saved, now]);
}

/** One place, and whether it is open now. */
export function useRestaurant(saved: SavedRestaurant): Restaurant {
  return { ...saved, ...openAt(saved.hours, useNow()) };
}
