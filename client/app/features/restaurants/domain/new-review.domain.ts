import type { Restaurant, StarCounts } from "./restaurant.domain";
import { starShares, type Review } from "./review.domain";

export const maxReviewLength = 500;

/** The counter would only distract before this. */
const countedCharacters = 100;

/** What someone filled in, before any checks. */
export type NewReviewFields = Readonly<{ stars?: number; text: string }>;

/** What to fix, in words. */
export type NewReviewMistakes = Readonly<{ stars?: string; text?: string }>;

export type NewReviewResult =
  | Readonly<{ ok: true; stars: number; text: string }>
  | Readonly<{ ok: false; mistakes: NewReviewMistakes }>;

function tidy(text: string): string {
  return text
    .replace(/[^\S\n]+/g, " ")
    .replace(/ ?\n ?/g, "\n")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}

function characters(count: number): string {
  return count === 1 ? "1 character" : `${count} characters`;
}

function findTextMistake(text: string): string | undefined {
  if (text === "") return "Write a few words about this place.";
  const extra = text.length - maxReviewLength;
  return extra > 0 ? `Make it ${characters(extra)} shorter.` : undefined;
}

export function readNewReview({ stars, text: typed }: NewReviewFields): NewReviewResult {
  const text = tidy(typed);
  const textMistake = findTextMistake(text);
  if (stars !== undefined && !textMistake) return { ok: true, stars, text };
  return {
    ok: false,
    mistakes: {
      ...(stars === undefined && { stars: "Choose how many stars to give." }),
      ...(textMistake && { text: textMistake }),
    },
  };
}

/** How much room is left, once it matters. */
export function describeLength(typed: string): string | undefined {
  const left = maxReviewLength - tidy(typed).length;
  if (left > countedCharacters) return undefined;
  return left < 0 ? `${characters(-left)} too long` : `${characters(left)} left`;
}

const starWords = ["Bad", "Not great", "Okay", "Good", "Loved it"];

/** One word for a number of stars, from 1 to 5. */
export function starWord(stars: number): string {
  return starWords[stars - 1] ?? "";
}

export type RatedReviews = Readonly<{ rating?: Restaurant["rating"]; /** Newest first. */ reviews: readonly Review[] }>;

/** The saved reviews with one more on top, and the rating that goes with them. */
export function addReview({ rating, reviews }: RatedReviews, review: Review): RatedReviews {
  const [five, four, three, two, one] = rating?.starCounts ?? [0, 0, 0, 0, 0];
  const add = (stars: number) => (review.stars === stars ? 1 : 0);
  const starCounts: StarCounts = [five + add(5), four + add(4), three + add(3), two + add(2), one + add(1)];
  const shares = starShares(starCounts);
  const reviewCount = shares.reduce((sum, { count }) => sum + count, 0);
  const average = shares.reduce((sum, { stars, count }) => sum + stars * count, 0) / reviewCount;
  return { rating: { average, reviewCount, starCounts }, reviews: [review, ...reviews] };
}

// This language writes dates as "2026-12-24".
const manilaDay = new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Manila", year: "numeric", month: "2-digit", day: "2-digit" });

export function dayInManila(time: Date): string {
  return manilaDay.format(time);
}
