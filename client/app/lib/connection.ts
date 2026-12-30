import { data } from "react-router";
import type { FormAnswer } from "./form-answer";
import { showNotice } from "./notice";

const retryMs = 3000;
const noticeMs = 6000;

/** Whether nothing came back at all. Every browser has its own words for it, and other mistakes in code are a TypeError too. */
function isLostConnection(error: unknown): boolean {
  return error instanceof TypeError && /fetch|load failed|network/i.test(error.message);
}

/**
 * For the `clientLoader` of a page. Without a connection, people stay on the page they are on, and the new one opens
 * by itself later. Going somewhere else ends it.
 */
export async function keepTrying<T>(load: () => Promise<T>, signal: AbortSignal): Promise<T> {
  let takeAway: (() => void) | undefined;
  try {
    for (;;) {
      try {
        return await load();
      } catch (error) {
        if (!isLostConnection(error) || signal.aborted) throw error;
        takeAway ??= showNotice("No connection. The page opens by itself once you're back online.");
        await waitForConnection(signal);
      }
    }
  } finally {
    takeAway?.();
  }
}

/** Until the browser says it is back, or a few seconds, because browsers don't always notice. */
async function waitForConnection(signal: AbortSignal): Promise<void> {
  await new Promise<void>((resolve, reject) => {
    const done = () => {
      clearTimeout(timer);
      window.removeEventListener("online", done);
      signal.removeEventListener("abort", stop);
      resolve();
    };
    const stop = () => {
      done();
      reject(signal.reason instanceof Error ? signal.reason : new Error("Went somewhere else"));
    };
    const timer = setTimeout(done, retryMs);
    window.addEventListener("online", done);
    signal.addEventListener("abort", stop);
  });
}

/** For the `clientAction` of a form. Without a connection, the form stays and says so. */
export async function sendForm(send: () => Promise<FormAnswer>) {
  const answer = await send().catch((error: unknown): FormAnswer => {
    if (isLostConnection(error)) return { problem: "No connection. Check your internet, then try again." };
    throw error;
  });
  // Only a change that worked, or a session that is over, is a reason to load everything again.
  return data(answer, { status: answer.isDone ? 200 : answer.isSignedOut ? 401 : 422 });
}

/** For a button without a place for words. */
export function explainNotSaved(words: string) {
  setTimeout(showNotice(words), noticeMs);
}
