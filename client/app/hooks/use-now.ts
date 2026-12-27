import { useSyncExternalStore } from "react";
import { useRouteLoaderData } from "react-router";
import type { loader } from "~/root";
import { startOfMinute } from "~/lib/start-of-minute";

const checkEveryMs = 5000;

function subscribe(onChange: () => void) {
  const timer = setInterval(onChange, checkEveryMs);
  return () => clearInterval(timer);
}

/** The current minute, which keeps going while a page is open. The first render uses the server's, so both draw the same page. */
export function useNow(): number {
  const serverNow = useRouteLoaderData<typeof loader>("root")?.now ?? 0;
  return useSyncExternalStore(
    subscribe,
    () => startOfMinute(Date.now()),
    () => serverNow,
  );
}
