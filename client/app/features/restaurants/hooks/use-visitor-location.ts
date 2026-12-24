import { useEffect, useSyncExternalStore } from "react";
import type { Location } from "../domain/restaurant.domain";

export type VisitorLocation =
  | Readonly<{ status: "off" | "asking" | "failed" }>
  | Readonly<{ status: "found"; location: Location }>;

const off: VisitorLocation = { status: "off" };

// Only ever changes in the browser, so visitors never share it on the server. It outlives the page,
// so coming back from a restaurant shows the same row right away. It is never saved or sent.
let current: VisitorLocation = off;
const listeners = new Set<() => void>();

function change(next: VisitorLocation) {
  current = next;
  for (const listener of listeners) listener();
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

function askForLocation() {
  if (current.status === "asking") return;
  if (!("geolocation" in navigator)) return change({ status: "failed" });
  change({ status: "asking" });
  navigator.geolocation.getCurrentPosition(
    ({ coords: { latitude, longitude } }) => change({ status: "found", location: { latitude, longitude } }),
    () => change({ status: "failed" }),
    { timeout: 10_000, maximumAge: 5 * 60_000 },
  );
}

/** Where the visitor is. The browser asks them only after `ask`, never on opening the page. */
export function useVisitorLocation(): Readonly<{ visitor: VisitorLocation; ask: () => void }> {
  const visitor = useSyncExternalStore(subscribe, () => current, () => off);

  // Someone who said yes before is not asked again. Older browsers cannot tell, so they show the button.
  useEffect(() => {
    if (current.status !== "off") return;
    navigator.permissions
      ?.query({ name: "geolocation" })
      .then(({ state }) => {
        if (state === "granted" && current.status === "off") askForLocation();
      })
      .catch(() => {});
  }, []);

  return { visitor, ask: askForLocation };
}
