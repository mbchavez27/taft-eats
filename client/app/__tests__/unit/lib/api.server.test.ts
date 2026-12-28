import { beforeEach, describe, expect, it, vi } from "vitest";
import { readFromApi, readOwnFromApi, readPhotoFromApi, sendPhotoToApi, sendToApi } from "~/lib/api.server";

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

const signedIn = new Request("http://localhost/account", {
  headers: { Cookie: "session=secret", "Sec-Fetch-Site": "same-origin", "X-Forwarded-For": "1.2.3.4", "User-Agent": "Safari" },
});

describe("readOwnFromApi", () => {
  it("passes on who asks, and nothing else about them", async () => {
    fetchFake.mockResolvedValue(Response.json({ name: "Kai" }));

    expect(await readOwnFromApi(signedIn, "/me")).toEqual({ name: "Kai" });
    const headers = new Headers(fetchFake.mock.calls[0]?.[1]?.headers);
    expect(Object.fromEntries(headers)).toEqual({ cookie: "session=secret", "sec-fetch-site": "same-origin", "x-forwarded-for": "1.2.3.4" });
  });

  it("finds nobody without asking when there is no session", async () => {
    expect(await readOwnFromApi(new Request("http://localhost/"), "/me")).toBeUndefined();
    expect(fetchFake).not.toHaveBeenCalled();
  });

  it("finds nobody when the session is over", async () => {
    fetchFake.mockResolvedValue(new Response(null, { status: 401 }));
    expect(await readOwnFromApi(signedIn, "/me")).toBeUndefined();
  });

  it("doesn't take a broken server for nobody", async () => {
    fetchFake.mockResolvedValue(new Response(null, { status: 500 }));
    await expect(readOwnFromApi(signedIn, "/me")).rejects.toMatchObject({ init: { status: 503 } });
  });
});

describe("sendToApi", () => {
  it("tells which place was added", async () => {
    fetchFake.mockResolvedValue(Response.json({ id: "kuyas-grill", name: "Kuya's Grill" }, { status: 201 }));
    expect(await sendToApi(signedIn, "POST", "/restaurants", {})).toMatchObject({ data: { isDone: true, added: { id: "kuyas-grill", name: "Kuya's Grill" } } });
  });

  it("survives a refusal without words, which other sites get", async () => {
    fetchFake.mockResolvedValue(new Response("cross-origin request", { status: 403 }));
    expect(await sendToApi(signedIn, "POST", "/restaurants", {})).toMatchObject({ data: { problem: "This didn't work. Try again in a minute." }, init: { status: 403 } });
  });

  it("sends the change and hands the new session to the browser", async () => {
    fetchFake.mockResolvedValue(new Response(null, { status: 204, headers: { "Set-Cookie": "session=new; HttpOnly" } }));

    const answer = await sendToApi(signedIn, "POST", "/sessions", { email: "ana@example.com" });
    expect(answer).toMatchObject({ data: { isDone: true }, init: { headers: { "Set-Cookie": "session=new; HttpOnly" } } });
    expect(fetchFake).toHaveBeenCalledExactlyOnceWith(
      "http://127.0.0.1:8080/sessions",
      expect.objectContaining({ method: "POST", body: '{"email":"ana@example.com"}' }),
    );
  });

  it.each([
    [422, { mistakes: { email: "Enter your email." } }, { mistakes: { email: "Enter your email." } }],
    [429, { error: "Too many tries." }, { problem: "Too many tries." }],
    [409, { error: "The owner looks after this menu now." }, { problem: "The owner looks after this menu now." }],
    [403, { error: "This account is blocked." }, { problem: "This account is blocked." }],
    [401, { error: "Sign in first." }, { isSignedOut: true }],
    [500, { error: "secret details" }, { problem: "This didn't work. Try again in a minute." }],
  ])("turns a %i into words for the form", async (status, body, answer) => {
    fetchFake.mockResolvedValue(Response.json(body, { status }));
    expect(await sendToApi(signedIn, "POST", "/sessions")).toMatchObject({ data: answer, init: { status } });
  });

  it("says so when nothing answers", async () => {
    fetchFake.mockRejectedValue(new TypeError("fetch failed"));
    expect(await sendToApi(signedIn, "POST", "/sessions")).toMatchObject({ data: { problem: "This didn't work. Try again in a minute." }, init: { status: 503 } });
  });
});

describe("sendPhotoToApi", () => {
  function photo(headers: Record<string, string> = {}) {
    return new Request("http://localhost/photos", { method: "POST", body: "sisig", headers: { Cookie: "session=secret", ...headers } });
  }

  it("passes the photo on with who sends it, and gives the id", async () => {
    fetchFake.mockResolvedValue(Response.json({ id: "one" }, { status: 201 }));
    const response = await sendPhotoToApi(photo());
    expect(response.status).toBe(201);
    expect(await response.json()).toEqual({ id: "one" });
    const [address, options] = fetchFake.mock.calls[0] ?? [];
    expect(address).toBe("http://127.0.0.1:8080/photos");
    expect(new Headers(options?.headers).get("Cookie")).toBe("session=secret");
    expect(await new Response(options?.body).text()).toBe("sisig");
  });

  it("refuses a heavy one without asking", async () => {
    const response = await sendPhotoToApi(photo({ "Content-Length": String(10 * 1024 * 1024 + 1) }));
    expect(response.status).toBe(422);
    expect(await response.json()).toEqual({ mistakes: { photo: "A photo can be up to 10 MB." } });
    expect(fetchFake).not.toHaveBeenCalled();
  });

  it.each([
    [422, { mistakes: { photo: "Not a photo." } }, { mistakes: { photo: "Not a photo." } }],
    [401, { error: "Sign in first." }, { isSignedOut: true }],
    [429, { error: "Enough." }, { problem: "Enough." }],
    [500, { error: "secret details" }, { problem: "This didn't work. Try again in a minute." }],
  ])("turns a %i into words", async (status, body, answer) => {
    fetchFake.mockResolvedValue(Response.json(body, { status }));
    const response = await sendPhotoToApi(photo());
    expect(response.status).toBe(status);
    expect(await response.json()).toEqual(answer);
  });
});

describe("readPhotoFromApi", () => {
  it("lets browsers keep a photo, and never guess what it is", async () => {
    fetchFake.mockResolvedValue(new Response("jpeg", { headers: { "Cache-Control": "public, immutable" } }));
    const response = await readPhotoFromApi("../me", "small");
    expect(fetchFake.mock.calls[0]?.[0]).toBe("http://127.0.0.1:8080/photos/..%2Fme/small");
    expect(Object.fromEntries(response.headers)).toEqual({ "cache-control": "public, immutable", "content-type": "image/jpeg", "x-content-type-options": "nosniff" });
    expect(await response.text()).toBe("jpeg");
  });

  it.each([
    [404, 404],
    [500, 503],
  ])("turns a %i into %i", async (status, shown) => {
    fetchFake.mockResolvedValue(new Response("details", { status }));
    const response = await readPhotoFromApi("one", "small");
    expect(response.status).toBe(shown);
    expect(await response.text()).toBe("");
  });
});
