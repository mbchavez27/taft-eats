import { renameYourDishes } from "./use-menu";
import { renameYourRestaurants } from "./use-restaurants";
import { renameYourReviews } from "./use-reviews";

/** Puts a new name on everything someone posted before. */
export function renameYourPosts(from: string, to: string) {
  if (from === to) return;
  renameYourReviews(from, to);
  renameYourDishes(from, to);
  renameYourRestaurants(from, to);
}
