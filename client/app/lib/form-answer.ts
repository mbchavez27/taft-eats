/** What to fix, in words, by the name of the box. */
export type FormMistakes = Readonly<Record<string, string>>;

/** The start of a place that was just added, for a link to it. */
export type AddedRestaurant = Readonly<{ id: string; name: string }>;

/** What our server says about a form. */
export type FormAnswer = Readonly<{
  isDone?: boolean;
  mistakes?: FormMistakes;
  /** What went wrong when no box is to blame. */
  problem?: string;
  /** Their session is over, so the page asks them to sign in. */
  isSignedOut?: boolean;
  added?: AddedRestaurant;
}>;
