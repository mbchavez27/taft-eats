import { expect, test } from "vitest";
import { sendForm } from "~/lib/connection";

const lostWords = ["Failed to fetch", "Load failed", "NetworkError when attempting to fetch resource."];

test.each(lostWords)("keeps the form when the browser says %s", async (words) => {
  const answer = await sendForm(() => Promise.reject(new TypeError(words)));

  expect(answer.data).toEqual({ problem: "No connection. Check your internet, then try again." });
  expect(answer.init?.status).toBe(422);
});

test("doesn't hide other mistakes", async () => {
  const mistake = new TypeError("x is not a function");

  await expect(sendForm(() => Promise.reject(mistake))).rejects.toBe(mistake);
});

test("only a change that worked counts as one", async () => {
  expect((await sendForm(() => Promise.resolve({ isDone: true }))).init?.status).toBe(200);
  expect((await sendForm(() => Promise.resolve({ mistakes: { email: "Enter your email." } }))).init?.status).toBe(422);
});
