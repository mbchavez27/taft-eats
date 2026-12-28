import { useEffect } from "react";
import {
  isRouteErrorResponse,
  Links,
  Meta,
  Outlet,
  Scripts,
  ScrollRestoration,
  type ShouldRevalidateFunctionArgs,
} from "react-router";

import LoadingLine from "~/components/shared/LoadingLine";
import Navbar from "~/components/shared/Navbar";
import Notice from "~/components/shared/Notice";
import PageBackdrop from "~/components/shared/PageBackdrop";
import TryAgainButton from "~/components/shared/TryAgainButton";
import { AccountLink, isSentToSignIn, SideAccount, type Account } from "~/features/account";
import { RestaurantSearch, ViewMenu, ViewSwitch, type Landmark, type SavedRestaurant } from "~/features/restaurants";
import { useIsFullWidth } from "~/hooks/use-is-full-width";
import { useSwipeBack } from "~/hooks/use-swipe-back";
import type { Route } from "./+types/root";
import { readFromApi, readOwnFromApi } from "./lib/api.server";
import { keepTrying } from "./lib/connection";
import { prefetchPages } from "./lib/prefetch-pages";
import { styleGuardScript } from "./lib/security-headers";
import { startOfMinute } from "./lib/start-of-minute";
import "./app.css";

/** What every page needs: who is signed in, the places, and the time for the first render, so the server and the browser agree on what is open. */
export async function loader({ request }: Route.LoaderArgs) {
  const [account, restaurants, landmarks] = await Promise.all([
    readOwnFromApi<Account>(request, "/me"),
    readFromApi<readonly SavedRestaurant[]>("/restaurants"),
    readFromApi<readonly Landmark[]>("/landmarks"),
  ]);
  return { now: startOfMinute(Date.now()), account, restaurants, landmarks };
}

export function clientLoader({ request, serverLoader }: Route.ClientLoaderArgs) {
  return keepTrying(() => serverLoader(), request.signal);
}

/** After that, the browser has its own clock, and keeps all this until someone changes something, or their session is over. */
export function shouldRevalidate({ formMethod, actionStatus = 200, currentUrl, nextUrl }: ShouldRevalidateFunctionArgs) {
  const hasChanged = formMethod !== undefined && formMethod !== "GET" && actionStatus < 400;
  // Something of ours asked for it, without going anywhere.
  const isAskedFor = formMethod === undefined && currentUrl.href === nextUrl.href;
  // Our server doesn't know them anymore, whatever the page still says.
  return hasChanged || isAskedFor || actionStatus === 401 || isSentToSignIn(nextUrl.search);
}

export function Layout({ children }: { children: React.ReactNode }) {
  const isFullWidth = useIsFullWidth();

  return (
    <html lang="en" data-full-width={isFullWidth || undefined}>
      <head>
        <meta charSet="utf-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        {/* Matches --color-primary, so the phone's browser bar continues the navbar. */}
        <meta name="theme-color" content="#326f33" />
        <link rel="icon" href="/favicon.ico" sizes="16x16 32x32 48x48" />
        <link rel="apple-touch-icon" href="/apple-touch-icon.png" />
        <Meta />
        <Links />
      </head>
      <body>
        {/* Chrome can start before the styles arrive, then animates the navbar from its unstyled look.
            A script always waits for the styles, so nothing after this one shows too early. */}
        <script>{styleGuardScript}</script>
        <Navbar
          search={<RestaurantSearch />}
          viewSwitch={<ViewSwitch />}
          viewMenu={<ViewMenu />}
          accountLink={<AccountLink />}
          sideAccount={<SideAccount />}
        />
        <PageBackdrop />
        {/* On laptops, a cream sheet a bit wider than the content covers the middle of the photo,
            or all of it on full width pages. It is only painted behind, so the content keeps its own width. */}
        <div
          className={`relative isolate min-h-[calc(100svh-3.5rem)] before:absolute before:inset-y-0 before:-z-10 before:bg-page lg:before:content-[''] ${isFullWidth ? "before:inset-x-0" : "before:inset-x-[4%]"}`}
        >
          {children}
        </div>
        <LoadingLine />
        <Notice />
        <ScrollRestoration />
        <Scripts />
      </body>
    </html>
  );
}

export default function App() {
  useSwipeBack();
  useEffect(prefetchPages, []);
  return <Outlet />;
}

export function ErrorBoundary({ error }: Route.ErrorBoundaryProps) {
  const isMissing = isRouteErrorResponse(error) && error.status === 404;
  const message = isMissing ? "404" : "This page couldn't load";
  let details = isMissing ? "The requested page could not be found." : "Check your connection and try again.";
  let stack: string | undefined;

  if (isRouteErrorResponse(error)) {
    if (error.status === 503) details = "Taft Eats isn't available right now. Try again in a minute.";
  } else if (import.meta.env.DEV && error && error instanceof Error) {
    details = error.message;
    stack = error.stack;
  }

  return (
    <main className="page-container pt-8 pb-12">
      <title>{`${message} | Taft Eats`}</title>
      <h1 className="text-[1.75rem] leading-tight font-bold tracking-tight md:text-[2rem]">{message}</h1>
      <p className="mt-1 text-[0.9375rem] text-ink-soft">{details}</p>
      {!isMissing && (
        <div className="mt-5">
          <TryAgainButton />
        </div>
      )}
      {stack && (
        <pre className="w-full p-4 overflow-x-auto">
          <code>{stack}</code>
        </pre>
      )}
    </main>
  );
}
