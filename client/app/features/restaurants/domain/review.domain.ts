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

// A fixed time zone, so the server and every phone show the same day.
const reviewDate = new Intl.DateTimeFormat("en-US", { dateStyle: "medium", timeZone: "UTC" });

/** "2026-11-05" becomes "Nov 5, 2026". */
export function formatReviewDate(date: string): string {
  return reviewDate.format(new Date(date));
}
