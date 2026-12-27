import { createTabStore, useTabValue, useTabValues } from "~/lib/tab-store";
import { addReview, dayInManila } from "../domain/new-review.domain";
import type { Restaurant } from "../domain/restaurant.domain";
import { reviewsBy, reviewsOf, type Review } from "../domain/review.domain";

/** By restaurant id. */
const postedReviews = createTabStore<Review>();
const drafts = createTabStore<string>();

/** Words someone typed but didn't post, so closing the window by accident loses nothing. */
export function readDraft(restaurantId: string): string | undefined {
  return drafts.get(restaurantId);
}

export function keepDraft(restaurantId: string, text: string) {
  drafts.set(restaurantId, text);
}

/** The reviews and rating of a place, with the review written since the page was loaded. */
export function useReviews({ id, rating }: Pick<Restaurant, "id" | "rating">, savedReviews: readonly Review[]) {
  const posted = useTabValue(postedReviews, id);
  const saved = { rating, reviews: reviewsOf(id, savedReviews) };

  /** One per person: posting again replaces the first one. */
  function post(author: string, stars: number, text: string) {
    postedReviews.set(id, { id: `new-${id}`, restaurantId: id, author, stars, text, date: dayInManila(new Date()) });
    drafts.set(id, undefined);
  }

  return { ...(posted ? addReview(saved, posted) : saved), posted, post };
}

/** Everything one person wrote since the page was loaded, newest first. */
export function useYourReviews(name: string | undefined): readonly Review[] {
  const posted = useTabValues(postedReviews);
  return name === undefined ? [] : reviewsBy(name, posted);
}

/** Puts a new name on what someone wrote before. */
export function renameYourReviews(from: string, to: string) {
  for (const review of postedReviews.all()) {
    if (review.author === from) postedReviews.set(review.restaurantId, { ...review, author: to });
  }
}
