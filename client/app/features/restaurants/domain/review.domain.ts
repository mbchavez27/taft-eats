import type { StarCounts } from "./restaurant.domain";

export type Review = Readonly<{
  id: string;
  restaurantId: string;
  author: string;
  /** From 1 to 5. */
  stars: number;
  text: string;
  /** Such as "2026-11-05". */
  date: string;
}>;

export type StarShare = Readonly<{ stars: number; count: number; percent: number }>;

/** The reviews of one place, newest first. */
export function reviewsOf(restaurantId: string, reviews: readonly Review[]): readonly Review[] {
  return reviews
    .filter((review) => review.restaurantId === restaurantId)
    .sort((a, b) => b.date.localeCompare(a.date));
}

/** How much of the total each number of stars has, from 5 stars to 1. */
export function starShares(counts: StarCounts): readonly StarShare[] {
  const total = counts.reduce((sum, count) => sum + count, 0);
  return counts.map((count, index) => ({
    stars: 5 - index,
    count,
    percent: total === 0 ? 0 : (count / total) * 100,
  }));
}

/** How many percent gave 4 or 5 stars. */
export function happyPercent(counts: StarCounts): number {
  const [five, four] = starShares(counts);
  return Math.round((five?.percent ?? 0) + (four?.percent ?? 0));
}

export type ReviewSort = "newest" | "highest" | "lowest";

export type ReviewView = Readonly<{
  /** Only reviews with this many stars. */
  stars?: number;
  /** Newest first when absent. */
  sort?: ReviewSort;
}>;

/** The reviews someone asked for. Expects the newest first, which also decides between equal stars. */
export function viewReviews(reviews: readonly Review[], { stars, sort = "newest" }: ReviewView): readonly Review[] {
  const chosen = reviews.filter((review) => stars === undefined || review.stars === stars);
  if (sort === "newest") return chosen;
  return chosen.sort((a, b) => (sort === "highest" ? b.stars - a.stars : a.stars - b.stars));
}

/** A whole number that is always the same for the same name, and very different for similar names. */
export function numberFromName(name: string): number {
  let number = 2166136261;
  for (const letter of name) number = Math.imul(number ^ (letter.codePointAt(0) ?? 0), 16777619);
  // The last steps mix it again, or short names would end up close together.
  number = Math.imul(number ^ (number >>> 15), 2246822507);
  return (number ^ (number >>> 13)) >>> 0;
}

// A fixed time zone, so the server and every phone show the same day.
const reviewDate = new Intl.DateTimeFormat("en-US", { dateStyle: "medium", timeZone: "UTC" });

/** "2026-11-05" becomes "Nov 5, 2026". */
export function formatReviewDate(date: string): string {
  return reviewDate.format(new Date(date));
}
