import { beforeEach, describe, expect, it, vi } from "vitest";
import { readFromApi } from "~/lib/api.server";

const fetchFake = vi.fn<typeof fetch>();

beforeEach(() => {
  fetchFake.mockReset();
  vi.stubGlobal("fetch", fetchFake);
  vi.spyOn(console, "error").mockImplementation(() => undefined);
});

describe("readFromApi", () => {
  it("asks the server once for exactly this address, and gives its answer", async () => {
    fetchFake.mockResolvedValue(Response.json([{ id: "agno" }]));

    expect(await readFromApi("/landmarks")).toEqual([{ id: "agno" }]);
    expect(fetchFake).toHaveBeenCalledExactlyOnceWith("http://127.0.0.1:8080/landmarks", expect.objectContaining({ signal: expect.any(AbortSignal) as AbortSignal }));
  });

  it.each([
    [404, 404],
    [500, 503],
    [503, 503],
  ])("turns a %i of the server into a page with %i", async (status, shown) => {
    fetchFake.mockResolvedValue(new Response(null, { status }));

    await expect(readFromApi("/restaurants/nope")).rejects.toMatchObject({ init: { status: shown } });
  });

  it("says the site is unavailable when nothing answers", async () => {
    fetchFake.mockRejectedValue(new TypeError("fetch failed"));

    await expect(readFromApi("/restaurants")).rejects.toMatchObject({ init: { status: 503 } });
  });
});
