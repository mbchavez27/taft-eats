import { createTabStore, useTabValue } from "./tab-store";

const current = "current";
const notices = createTabStore<string>();

/** One line at the bottom of any page, for news that belongs to no box or button. Gives back how to take it away. */
export function showNotice(words: string): () => void {
  notices.set(current, words);
  return () => {
    if (notices.get(current) === words) notices.set(current, undefined);
  };
}

export function useNotice(): string | undefined {
  return useTabValue(notices, current);
}
