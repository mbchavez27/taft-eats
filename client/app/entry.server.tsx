import { randomBytes } from "node:crypto";
import { PassThrough } from "node:stream";
import { createReadableStreamFromReadable } from "@react-router/node";
import { isbot } from "isbot";
import { renderToPipeableStream } from "react-dom/server";
import { ServerRouter, type EntryContext } from "react-router";
import { addSecurityHeaders, contentSecurityPolicy } from "./lib/security-headers";

/** After this, the server stops waiting for slow parts of a page. */
export const streamTimeout = 5_000;

/** Sends a page. The same as the one React Router has built in, plus the security headers. */
export default function handleRequest(request: Request, status: number, headers: Headers, routerContext: EntryContext) {
  // New for every page, so a script someone sneaks in can't know it. The tools for developing need scripts without one.
  const nonce = import.meta.env.PROD ? randomBytes(16).toString("base64") : undefined;
  addSecurityHeaders(headers);
  headers.set("Content-Type", "text/html; charset=utf-8");
  if (nonce) headers.set("Content-Security-Policy", contentSecurityPolicy(nonce));
  if (request.method === "HEAD") return new Response(null, { status, headers });

  return new Promise<Response>((resolve, reject) => {
    let hasStarted = false;
    let currentStatus = status;
    // Search engines get the whole page at once.
    const ready = isbot(request.headers.get("user-agent")) ? "onAllReady" : "onShellReady";

    const { pipe, abort } = renderToPipeableStream(<ServerRouter context={routerContext} url={request.url} nonce={nonce} />, {
      nonce,
      [ready]() {
        hasStarted = true;
        const body = new PassThrough({
          final(done) {
            clearTimeout(timer);
            done();
          },
        });
        pipe(body);
        resolve(new Response(createReadableStreamFromReadable(body), { status: currentStatus, headers }));
      },
      onShellError(error: unknown) {
        clearTimeout(timer);
        reject(error instanceof Error ? error : new Error(String(error)));
      },
      onError(error: unknown) {
        currentStatus = 500;
        // Earlier ones are reported by React Router.
        if (hasStarted) console.error(error);
      },
    });
    const timer = setTimeout(abort, streamTimeout + 1000);
  });
}

/** The data of a page, when someone goes there from another one. */
export function handleDataRequest(response: Response) {
  addSecurityHeaders(response.headers);
  return response;
}
