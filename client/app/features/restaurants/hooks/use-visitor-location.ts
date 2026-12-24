import { useEffect, useSyncExternalStore } from "react";
import type { Location } from "../domain/restaurant.domain";

export type VisitorLocation =
  | Readonly<{ status: "off" | "asking" | "failed" }>
  | Readonly<{ status: "found"; location: Location }>;

const asking: VisitorLocation = { status: "asking" };
const off: VisitorLocation = { status: "off" };
/** Someone who opens a few pages in a row is still about where they were. */
const fewMinutes = 5 * 60_000;

// Only ever changes in the browser, so visitors never share it on the server. It outlives the page,
// so coming back from a restaurant shows the same row right away. It is never saved or sent.
let current: VisitorLocation = asking;
let hasAsked = false;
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

function findVisitor(whenItFails: "off" | "failed", maximumAge: number) {
  hasAsked = true;
  if (!("geolocation" in navigator)) return change({ status: whenItFails });
  change(asking);
  navigator.geolocation.getCurrentPosition(
    ({ coords: { latitude, longitude } }) => change({ status: "found", location: { latitude, longitude } }),
    () => change({ status: whenItFails }),
    { timeout: 10_000, maximumAge },
  );
}

/** Always gets a new location, because the visitor may have walked since. */
function ask() {
  if (!hasAsked || current.status !== "asking") findVisitor("failed", 0);
}

/** Where the visitor is. Asks by itself once per visit, and again whenever they press the button. */
export function useVisitorLocation(): Readonly<{ visitor: VisitorLocation; ask: () => void }> {
  const visitor = useSyncExternalStore(subscribe, () => current, () => asking);

  // The browser shows its question unless they already answered. A no only brings back the button,
  // because nobody pressed anything that needs an explanation.
  useEffect(() => {
    if (!hasAsked) findVisitor("off", fewMinutes);
  }, []);

  return { visitor, ask };
}

/** The same, but never asks by itself. It is only known already when another page asked before. */
export function useVisitorLocationOnRequest(): Readonly<{ visitor: VisitorLocation; ask: () => void }> {
  const visitor = useSyncExternalStore(subscribe, () => (hasAsked ? current : off), () => off);
  return { visitor, ask };
}
