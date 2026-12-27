/** What people type to get past a box they don't want to fill in. */
const placeholders = new Set(["asd", "none", "n/a", "na", "nothing", "test", "testing", "sample", "idk", "wala", "ewan", "secret", "xxx", "abc", "lorem ipsum", "blah", "null", "undefined"]);

const keyboardRows = ["qwertyuiop", "asdfghjkl", "zxcvbnm"].flatMap((row) => [row, [...row].reverse().join("")]);

const nonsense = "This doesn't look real. Check it and try again.";

/**
 * Why an answer can't be a real one, or nothing when it could be. Only catches what is surely wrong,
 * because names like "7-Eleven", "BBQ" and "2F" are fine. The server must check the same.
 */
export function findNonsense(text: string): string | undefined {
  if (/https?:|www\.|\w\.(com|net|org|ph|io|co|xyz)\b/i.test(text)) return "Leave out links.";
  if (/[<>{}\\]/.test(text)) return "Use only letters, numbers and simple signs.";
  const hasLetter = /\p{L}/u.test(text);
  const isTooShort = [...text].length < 2;
  const repeatsOneSign = /(.)\1{3,}/iu.test(text);
  const isPlaceholder = placeholders.has(text.toLowerCase());
  return !hasLetter || isTooShort || repeatsOneSign || isPlaceholder || text.toLowerCase().split(/[^\p{L}]+/u).some(isMash) ? nonsense : undefined;
}

/** A word nobody says: "asdfgh", "hahaha" or "bcdfg". */
function isMash(word: string): boolean {
  const isKeyboardRun = (word.length >= 4 && keyboardRows.some((row) => row.includes(word))) || /asdf|qwer|zxcv|hjkl/.test(word);
  const repeatsItself = /^(.{2,3})\1{2,}$/u.test(word);
  const hasNoVowel = /^[b-df-hj-np-tv-xz]{5,}$/.test(word);
  return isKeyboardRun || repeatsItself || hasNoVowel;
}

/** Nobody can take photos and pin a place faster than this. */
const fastestHumanMs = 4000;

/** Simple scripts fill in everything at once, also the box people can't see. Real protection has to be on the server. */
export function looksAutomated({ trap, msOpen }: Readonly<{ trap: string; msOpen: number }>): boolean {
  return trap !== "" || msOpen < fastestHumanMs;
}
