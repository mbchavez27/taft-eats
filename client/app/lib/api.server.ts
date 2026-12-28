import { data } from "react-router";
import type { FormAnswer, FormMistakes } from "./form-answer";

/** Where our Go server is. Only this server talks to it, never a browser. */
const apiUrl = process.env.API_URL ?? "http://127.0.0.1:8080";

/** Longer than this, people are better off with a message. */
const timeoutMs = 5000;

/** Who asks, from which site, and from where. Go needs these to let people in and keep others out. */
const passedOn = ["Cookie", "Sec-Fetch-Site", "X-Forwarded-For"];

type Path = `/${string}`;

async function ask(path: Path, options: RequestInit = {}): Promise<Response | undefined> {
  return fetch(`${apiUrl}${path}`, { ...options, signal: AbortSignal.timeout(timeoutMs) }).catch((error: unknown) => {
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
export async function sendToApi(request: Request, method: "POST" | "PUT" | "PATCH" | "DELETE", path: Path, body?: Readonly<Record<string, string | number>>) {
  const response = await ask(path, { method, headers: headersOf(request), ...(body && { body: JSON.stringify(body) }) });
  if (response?.ok) {
    const session = response.headers.get("Set-Cookie");
    return data<FormAnswer>({ isDone: true }, session === null ? {} : { headers: { "Set-Cookie": session } });
  }
  if (response?.status === 422) {
    const { mistakes } = (await response.json()) as { mistakes: FormMistakes };
    return data<FormAnswer>({ mistakes }, { status: 422 });
  }
  if (response?.status === 401) return data<FormAnswer>({ isSignedOut: true }, { status: 401 });
  // Both come with words for people: too many today, and a menu that isn't theirs to change.
  if (response?.status === 429 || response?.status === 409) {
    const { error } = (await response.json()) as { error: string };
    return data<FormAnswer>({ problem: error }, { status: response.status });
  }
  return data<FormAnswer>({ problem: "This didn't work. Try again in a minute." }, { status: response?.status ?? 503 });
}
