/** What to fix, in words, by the name of the box. */
export type FormMistakes = Readonly<Record<string, string>>;

/** What our server says about a form. */
export type FormAnswer = Readonly<{
  isDone?: boolean;
  mistakes?: FormMistakes;
  /** What went wrong when no box is to blame. */
  problem?: string;
  /** Their session is over, so the page asks them to sign in. */
  isSignedOut?: boolean;
}>;

/** For a place someone just added. Remove once the server saves those. */
export const onlyOnThisScreen: FormAnswer = { problem: "This place is only on your screen for now, so nothing can be added to it yet." };
