import { data } from "react-router";
import type { AddedRestaurant, FormAnswer, FormMistakes } from "./form-answer";

/** Where our Go server is. Only this server talks to it, never a browser. */
const apiUrl = process.env.API_URL ?? "http://127.0.0.1:8080";

/** Longer than this, people are better off with a message. */
const timeoutMs = 5000;

/** A phone with a bad connection needs a while to send a large photo. */
const photoTimeoutMs = 5 * 60 * 1000;

/** The same as in the browser and in Go. */
const maxPhotoBytes = 10 * 1024 * 1024;

/** Who asks, from which site, and from where. Go needs these to let people in and keep others out. */
const passedOn = ["Cookie", "Sec-Fetch-Site", "X-Forwarded-For"];

type Path = `/${string}`;

async function ask(path: Path, options: RequestInit = {}, waitMs = timeoutMs): Promise<Response | undefined> {
  return fetch(`${apiUrl}${path}`, { ...options, signal: AbortSignal.timeout(waitMs) }).catch((error: unknown) => {
    console.error(`No answer from the server for ${path}`, error);
    return undefined;
  });
}

function headersOf(request: Request): Headers {
  const headers = new Headers();
  for (const name of passedOn) {
    const value = request.headers.get(name);
    if (value !== null) headers.set(name, value);
  }
  return headers;
}

/** Reads something from our Go server. Stops the page with a 404 when it isn't there, and a 503 when the server can't answer. */
export async function readFromApi<T>(path: Path): Promise<T> {
  const response = await ask(path);
  if (response?.status === 404) throw data(null, { status: 404 });
  if (!response?.ok) throw data(null, { status: 503 });
  // The Go tests keep these answers in the shape of our own types.
  return (await response.json()) as T;
}

/** The same for something of whoever is signed in. Nothing when nobody is. */
export async function readOwnFromApi<T>(request: Request, path: Path): Promise<T | undefined> {
  if (!request.headers.has("Cookie")) return undefined;
  const response = await ask(path, { headers: headersOf(request) });
  if (response?.status === 401) return undefined;
  if (!response?.ok) throw data(null, { status: 503 });
  return (await response.json()) as T;
}

/** Sends a change for whoever asked, and gives their browser the new session, if any. */
export async function sendToApi(request: Request, method: "POST" | "PUT" | "PATCH" | "DELETE", path: Path, body?: unknown) {
  const response = await ask(path, { method, headers: headersOf(request), ...(body !== undefined && { body: JSON.stringify(body) }) });
  if (response?.ok) {
    const session = response.headers.get("Set-Cookie");
    // Only a new place has something to tell.
    const added = response.status === 201 ? ((await response.json()) as AddedRestaurant) : undefined;
    return data<FormAnswer>({ isDone: true, ...(added && { added }) }, session === null ? {} : { headers: { "Set-Cookie": session } });
  }
  return data(await explain(response), { status: response?.status ?? 503 });
}

/** Why our Go server said no, for people. */
async function explain(response: Response | undefined): Promise<FormAnswer> {
  if (response?.status === 422) {
    const { mistakes } = (await response.json()) as { mistakes: FormMistakes };
    return { mistakes };
  }
  if (response?.status === 401) return { isSignedOut: true };
  // These come with words for people: too many today, a menu that isn't theirs to change, and a blocked account.
  if (response && [403, 409, 429].includes(response.status) && response.headers.get("Content-Type")?.includes("json")) {
    const { error } = (await response.json()) as { error: string };
    return { problem: error };
  }
  return { problem: "This didn't work. Try again in a minute." };
}

/** Passes a photo on while it still comes in, so large ones never wait in our memory. */
export async function sendPhotoToApi(request: Request): Promise<Response> {
  if (Number(request.headers.get("Content-Length")) > maxPhotoBytes) return Response.json({ mistakes: { photo: "A photo can be up to 10 MB." } }, { status: 422 });
  // Node only sends something that is still coming in with `duplex`, which the types don't know yet.
  const options: RequestInit & { duplex: "half" } = { method: "POST", headers: headersOf(request), body: request.body, duplex: "half" };
  const response = await ask("/photos", options, photoTimeoutMs);
  if (response?.ok) return Response.json(await response.json(), { status: 201 });
  return Response.json(await explain(response), { status: response?.status ?? 503 });
}

/** A photo that someone added, as a file. */
export async function readPhotoFromApi(id: string, size: string): Promise<Response> {
  const response = await ask(`/photos/${encodeURIComponent(id)}/${encodeURIComponent(size)}`, {}, photoTimeoutMs);
  if (!response?.ok) return new Response(null, { status: response?.status === 404 ? 404 : 503 });
  const headers = { "Content-Type": "image/jpeg", "X-Content-Type-Options": "nosniff", "Cache-Control": response.headers.get("Cache-Control") ?? "no-cache" };
  return new Response(response.body, { headers });
}
