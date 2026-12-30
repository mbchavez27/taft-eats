import type { FormAnswer } from "./form-answer";

/** What our server says about a photo: its id, or why not. */
export type PhotoAnswer = Readonly<{ id: string } | (FormAnswer & { id?: undefined })>;

/** More would fight for the same bad connection. The others wait. */
const atOnce = 3;
let sending = 0;
const waiting: (() => void)[] = [];

/** Saves a photo on our server, a few at a time. */
export async function sendPhoto(file: File): Promise<PhotoAnswer> {
  if (sending >= atOnce) await new Promise<void>((resolve) => waiting.push(resolve));
  sending++;
  try {
    const response = await fetch("/photos", { method: "POST", body: file, headers: { "Content-Type": file.type } }).catch(() => undefined);
    if (!response) return { problem: "No connection. Check your internet, then try again." };
    return (await response.json()) as PhotoAnswer;
  } catch {
    return { problem: "This didn't work. Try again in a minute." };
  } finally {
    sending--;
    waiting.shift()?.();
  }
}
