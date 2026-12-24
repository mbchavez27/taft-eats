import { LuExternalLink, LuLocateFixed } from "react-icons/lu";
import { solidButtonStyle, tallSandButtonStyle } from "~/components/shared/button-style";
import { formatMeters, formatMinutes, walkingMinutes } from "../domain/distance.domain";
import { tripTo } from "../domain/restaurant-page.domain";
import type { Location } from "../domain/restaurant.domain";
import type { RouteFromVisitor } from "../hooks/use-route";

type Props = { route: RouteFromVisitor; destination: Location; onFindMe: () => void };

const problems: Partial<Record<RouteFromVisitor["status"], string>> = {
  noLocation: "We couldn't get your location.",
  tooFar: "You're too far to walk.",
  none: "We couldn't find the way. Try Google Maps.",
};

/** Draws the way from the visitor on the map, and says how long it is for people who can't see it. */
export default function RouteFromMe({ route, destination, onFindMe }: Props) {
  const isFinding = route.status === "finding" || (route.status === "found" && route.isUpdating);

  return (
    <div className="flex flex-wrap items-center gap-x-4 gap-y-3 text-[0.9375rem]">
      <p role="status" className="text-pretty empty:sr-only">
        {route.status === "found" ? (
          <>
            <span className="font-semibold">{formatMinutes(walkingMinutes(route.meters))} walk from you</span>
            <span className="text-ink-soft tabular-nums"> · {formatMeters(route.meters)}</span>
          </>
        ) : (
          problems[route.status]
        )}
      </p>
      {route.status === "tooFar" && (
        <a href={tripTo(destination)} target="_blank" rel="noreferrer" className={solidButtonStyle}>
          Get directions on Google Maps
          <LuExternalLink aria-hidden="true" className="size-4 shrink-0" />
          <span className="sr-only">, opens in a new tab</span>
        </a>
      )}
      {/* Always the same button, so nobody using a keyboard loses their place. */}
      <button type="button" aria-disabled={isFinding} onClick={onFindMe} className={`cursor-pointer ${tallSandButtonStyle}`}>
        <LuLocateFixed aria-hidden="true" className="size-4 shrink-0" />
        {isFinding ? "Finding you…" : buttonText(route.status)}
      </button>
    </div>
  );
}

function buttonText(status: RouteFromVisitor["status"]): string {
  if (status === "off") return "Show the way from me";
  return status === "noLocation" || status === "none" ? "Try again" : "Update";
}
