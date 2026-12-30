import { useMemo } from "react";
import { useNow } from "~/hooks/use-now";
import { openAt } from "../domain/hours.domain";
import type { Restaurant, SavedRestaurant } from "../domain/restaurant.domain";

/** The same places, with whether each is open now. */
export function useRestaurants(saved: readonly SavedRestaurant[]): readonly Restaurant[] {
  const now = useNow();
  return useMemo(() => saved.map((restaurant) => ({ ...restaurant, ...openAt(restaurant.hours, now) })), [saved, now]);
}

/** One place, and whether it is open now. */
export function useRestaurant(saved: SavedRestaurant): Restaurant {
  return { ...saved, ...openAt(saved.hours, useNow()) };
}
