import { useMemo } from "react";
import { createTabStore, useTabValues } from "~/lib/tab-store";
import type { AddedRestaurant } from "../domain/new-restaurant.domain";
import type { Restaurant } from "../domain/restaurant.domain";
import { addDish } from "./use-menu";

/** By restaurant id. */
const added = createTabStore<AddedRestaurant>();

/** Its dishes count as added by the same person. */
export function addRestaurant(addedBy: string, restaurant: Restaurant) {
  added.set(restaurant.id, { restaurant, addedBy });
  for (const { name, items } of restaurant.menu ?? []) for (const item of items) addDish({ restaurantId: restaurant.id, groupName: name, item, addedBy });
}

/** For routes, which can't use hooks. Nothing on the server. */
export function findAddedRestaurant(id: string): Restaurant | undefined {
  return added.get(id)?.restaurant;
}

/** Every place, with the ones added since the page was loaded at the end. */
export function useRestaurants(saved: readonly Restaurant[]): readonly Restaurant[] {
  const more = useTabValues(added);
  return useMemo(() => [...saved, ...more.map(({ restaurant }) => restaurant)], [saved, more]);
}

/** The places one person added since the page was loaded, the last one first. */
export function useYourRestaurants(name: string | undefined): readonly Restaurant[] {
  const all = useTabValues(added);
  return all.filter(({ addedBy }) => addedBy === name).map(({ restaurant }) => restaurant).reverse();
}

/** Puts a new name on the places someone added before. */
export function renameYourRestaurants(from: string, to: string) {
  for (const { restaurant, addedBy } of added.all()) if (addedBy === from) added.set(restaurant.id, { restaurant, addedBy: to });
}
