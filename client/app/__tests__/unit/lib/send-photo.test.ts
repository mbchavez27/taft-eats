import { beforeEach, describe, expect, it, vi } from "vitest";
import { sendPhoto } from "~/lib/send-photo";

const fetchFake = vi.fn<typeof fetch>();
const file = new File(["sisig"], "sisig.jpg", { type: "image/jpeg" });

beforeEach(() => {
  fetchFake.mockReset();
  vi.stubGlobal("fetch", fetchFake);
});

describe("sendPhoto", () => {
  it("gives the id", async () => {
    fetchFake.mockResolvedValue(Response.json({ id: "one" }));
    expect(await sendPhoto(file)).toEqual({ id: "one" });
  });

  it("tells a lost connection from a broken server", async () => {
    fetchFake.mockRejectedValueOnce(new TypeError("Failed to fetch"));
    expect(await sendPhoto(file)).toEqual({ problem: "No connection. Check your internet, then try again." });
    fetchFake.mockResolvedValueOnce(new Response("<h1>Oops</h1>", { status: 502 }));
    expect(await sendPhoto(file)).toEqual({ problem: "This didn't work. Try again in a minute." });
  });

  it("sends three at a time, and the others after", async () => {
    const answers: ((response: Response) => void)[] = [];
    fetchFake.mockImplementation(() => new Promise((resolve) => answers.push(resolve)));
    const all = Promise.all(Array.from({ length: 5 }, () => sendPhoto(file)));
    await vi.waitFor(() => expect(answers).toHaveLength(3));
    answers[0]?.(Response.json({ id: "one" }));
    await vi.waitFor(() => expect(answers).toHaveLength(4));
    answers[1]?.(Response.json({ id: "two" }));
    await vi.waitFor(() => expect(answers).toHaveLength(5));
    answers.forEach((answer) => answer(Response.json({ id: "more" })));
    expect(await all).toHaveLength(5);
  });
});
