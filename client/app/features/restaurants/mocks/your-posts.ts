import type { AddedDish } from "../domain/menu-item.domain";
import type { SavedRestaurant } from "../domain/restaurant.domain";
import type { Review } from "../domain/review.domain";

/**
 * Made-up posts that everyone gets on their page, at the sample places of the server. Remove once
 * accounts are saved. They only show there, never on the page of a place.
 */
const authorId = "sample-student";
const author = "Sample student";

const reviews: readonly Review[] = [
  {
    id: "yours-1",
    restaurantId: "slurp-society",
    authorId,
    author,
    stars: 5,
    text: "The broth is rich and the noodles have a good bite. Worth the walk after a long exam.",
    date: "2026-12-12",
  },
  {
    id: "yours-2",
    restaurantId: "study-cup",
    authorId,
    author,
    stars: 4,
    text: "Quiet enough to finish a paper, and there are outlets by the window. Coffee is a bit pricey.",
    date: "2026-11-28",
  },
  {
    id: "yours-3",
    restaurantId: "wing-theory",
    authorId,
    author,
    stars: 3,
    text: "Good flavors, but we waited 25 minutes at lunch. Better in the afternoon.",
    date: "2026-11-09",
  },
];

/** Already on the menus of places nobody claimed, so the prices match. */
const dishNames: readonly Readonly<{ restaurantId: string; name: string }>[] = [
  { restaurantId: "seoul-bowl", name: "Cheese tteokbokki" },
  { restaurantId: "seoul-bowl", name: "Banana milk" },
  { restaurantId: "tita-nena", name: "Sizzling pork sisig" },
];

const addedIds = ["tita-nena", "wrap-star", "waffle-ward"];

type Places = readonly SavedRestaurant[];

/** Only at places that exist, like the other two. */
export function sampleYourReviews(places: Places): readonly Review[] {
  return reviews.filter(({ restaurantId }) => places.some(({ id }) => id === restaurantId));
}

export function sampleYourDishes(places: Places): readonly AddedDish[] {
  return dishNames.flatMap(({ restaurantId, name }) =>
    (places.find(({ id }) => id === restaurantId)?.menu ?? []).flatMap(({ name: groupName, items }) =>
      items.filter((item) => item.name === name).map((item) => ({ restaurantId, groupName, item, addedBy: authorId })),
    ),
  );
}

export function sampleYourRestaurants(places: Places): readonly SavedRestaurant[] {
  return places.filter(({ id }) => addedIds.includes(id));
}
