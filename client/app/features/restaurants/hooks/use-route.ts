import { useEffect, useState } from "react";
import type { Route, Streets } from "../domain/route.domain";
import type { Location } from "../domain/restaurant.domain";
import { streetAreaFor, type StreetArea } from "../domain/street-area.domain";
import { useVisitorLocationOnRequest } from "./use-visitor-location";

export type RouteFromVisitor =
  | Readonly<{ status: "off" | "finding" | "noLocation" | "tooFar" | "none" }>
  | Readonly<{ status: "found"; line: readonly Location[]; meters: number; isUpdating: boolean }>;

const loadStreets: Record<StreetArea, () => Promise<{ default: Streets }>> = {
  near: () => import("../data/streets-near.json"),
  far: () => import("../data/streets-far.json"),
};

type Answer = Readonly<{ from: Location; to: Location; route: Route }>;

/** The walk from the visitor to a place, once they ask for it. Waits for a place, and until `isReady`. */
export function useRoute(to: Location | undefined, isReady: boolean): Readonly<{ route: RouteFromVisitor; findMe: () => void }> {
  const { visitor, ask } = useVisitorLocationOnRequest();
  const [answer, setAnswer] = useState<Answer>();
  const from = visitor.status === "found" ? visitor.location : undefined;

  useEffect(() => {
    if (!from || !to || !isReady) return;
    let isCurrent = true;
    void loadRoute(from, to).then((route) => {
      if (isCurrent) setAnswer({ from, to, route });
    });
    return () => {
      isCurrent = false;
    };
  }, [from, to, isReady]);

  // The way to another place would be wrong, so it never shows, not even for a moment.
  return { route: describeRoute(visitor.status, from, answer?.to === to ? answer : undefined), findMe: ask };
}

function describeRoute(
  visitorStatus: "off" | "asking" | "failed" | "found",
  from: Location | undefined,
  answer: Answer | undefined,
): RouteFromVisitor {
  if (visitorStatus === "off") return { status: "off" };
  if (visitorStatus === "failed") return { status: "noLocation" };
  const isUpdating = !answer || answer.from !== from;
  // The old way stays on the map until the new one is known.
  if (answer?.route.status === "found") return { ...answer.route, isUpdating };
  return isUpdating ? { status: "finding" } : { status: answer.route.status };
}

/** The streets load only for someone who asks for the way. */
async function loadRoute(from: Location, to: Location): Promise<Route> {
  const area = streetAreaFor(from, to);
  if (!area) return { status: "tooFar" };
  try {
    const [{ findRoute }, { default: streets }] = await Promise.all([
      import("../domain/route.domain"),
      loadStreets[area](),
    ]);
    return findRoute(streets, from, to);
  } catch {
    // The files didn't load. The links to other maps still work.
    return { status: "none" };
  }
}
