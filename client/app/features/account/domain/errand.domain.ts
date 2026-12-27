/** What someone wanted to do when we asked them to sign in. */
export type Errand = Readonly<{
  /** The visit they were on, from the router. Going back to it is the only way to pick the errand up again. */
  visit: string;
  action: "review" | "item" | "restaurant";
  /** Only for a review, from 1 to 5, when they had chosen already. */
  stars?: number;
}>;

/** The errand a sign in link carries along. The browser keeps it in its history, so nothing about it is certain. */
export function readErrand(state: unknown): Errand | undefined {
  if (typeof state !== "object" || state === null || !("errand" in state)) return undefined;
  const { errand } = state;
  if (typeof errand !== "object" || errand === null || !("visit" in errand) || !("action" in errand)) return undefined;
  const { visit, action } = errand;
  if (typeof visit !== "string") return undefined;
  if (action !== "item" && action !== "review" && action !== "restaurant") return undefined;

  const stars = "stars" in errand ? errand.stars : undefined;
  if (action !== "review" || stars === undefined) return { visit, action };
  const isRating = typeof stars === "number" && Number.isInteger(stars) && stars >= 1 && stars <= 5;
  return isRating ? { visit, action, stars } : undefined;
}
