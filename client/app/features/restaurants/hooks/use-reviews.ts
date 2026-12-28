import { createTabStore, useTabValues } from "~/lib/tab-store";
import { addReview, dayInManila, type RatedReviews } from "../domain/new-review.domain";
import type { Restaurant } from "../domain/restaurant.domain";
import { reviewsBy, reviewsOf, type Review } from "../domain/review.domain";

type Person = Readonly<{ id: string; name: string }>;

/** By place and person, so everyone has their own. */
const postedReviews = createTabStore<Review>();
const drafts = createTabStore<string>();

function keyOf(restaurantId: string, personId: string): string {
  return `${restaurantId}/${personId}`;
}

/** Words someone typed but didn't post, so closing the window by accident loses nothing. Nobody else gets them. */
export function readDraft(restaurantId: string, personId: string): string | undefined {
  return drafts.get(keyOf(restaurantId, personId));
}

export function keepDraft(restaurantId: string, personId: string, text: string) {
  drafts.set(keyOf(restaurantId, personId), text);
}

/** The reviews and rating of a place, with the ones written since the page was loaded. `yours` is only from the person who is signed in. */
export function useReviews({ id, rating }: Pick<Restaurant, "id" | "rating">, savedReviews: readonly Review[], yourId: string | undefined) {
  const posted = useTabValues(postedReviews).filter(({ restaurantId }) => restaurantId === id);
  const yours = posted.find(({ authorId }) => authorId === yourId);
  const saved: RatedReviews = { rating, reviews: reviewsOf(id, savedReviews) };

  /** One per person: posting again replaces the first one. */
  function post(author: Person, stars: number, text: string) {
    const key = keyOf(id, author.id);
    postedReviews.set(key, { id: `new-${key}`, restaurantId: id, authorId: author.id, author: author.name, stars, text, date: dayInManila(new Date()) });
    drafts.set(key, undefined);
  }

  return { ...posted.reduce((all, review) => addReview(all, review), saved), yours, post };
}

/** Everything one person wrote since the page was loaded, newest first. */
export function useYourReviews(yourId: string | undefined): readonly Review[] {
  const posted = useTabValues(postedReviews);
  return yourId === undefined ? [] : reviewsBy(yourId, posted);
}

/** For routes, which can't use hooks. Nothing on the server. */
export function findPostedReviews(authorId: string): readonly Review[] {
  return reviewsBy(authorId, postedReviews.all());
}

/** Puts a new name on what someone wrote before. */
export function renameYourReviews(yourId: string, name: string) {
  for (const review of postedReviews.all()) {
    if (review.authorId === yourId && review.author !== name) postedReviews.set(keyOf(review.restaurantId, yourId), { ...review, author: name });
  }
}
