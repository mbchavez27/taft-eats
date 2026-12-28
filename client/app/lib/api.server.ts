import { data } from "react-router";

/** Where our Go server is. Only this server talks to it, never a browser. */
const apiUrl = process.env.API_URL ?? "http://127.0.0.1:8080";

/** Longer than this, people are better off with a message. */
const timeoutMs = 5000;

/** Reads something from our Go server. Stops the page with a 404 when it isn't there, and a 503 when the server can't answer. */
export async function readFromApi<T>(path: `/${string}`): Promise<T> {
  const response = await fetch(`${apiUrl}${path}`, { signal: AbortSignal.timeout(timeoutMs) }).catch((error: unknown) => {
    console.error(`No answer from the server for ${path}`, error);
    return undefined;
  });
  if (response?.status === 404) throw data(null, { status: 404 });
  if (!response?.ok) throw data(null, { status: 503 });
  // The Go tests keep these answers in the shape of our own types.
  return (await response.json()) as T;
}
