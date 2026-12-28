/** What to fix, in words, by the name of the box. */
export type FormMistakes = Readonly<Record<string, string>>;

/** What our server says about a form. */
export type FormAnswer = Readonly<{
  isDone?: boolean;
  mistakes?: FormMistakes;
  /** What went wrong when no box is to blame. */
  problem?: string;
}>;
