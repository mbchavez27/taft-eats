import { useEffect, useRef, useState } from "react";
import { LuLocateFixed } from "react-icons/lu";
import { isAroundTaft, type Landmark } from "../domain/landmark.domain";
import type { Location } from "../domain/restaurant.domain";
import type { VisitorLocation } from "../hooks/use-visitor-location";

type Props = {
  visitor: VisitorLocation;
  /** To tell whether the visitor is around at all. */
  landmarks: readonly Landmark[];
  /** Shows only the icon on phones, to leave room for the way above an open card. */
  isShort: boolean;
  onAsk: () => void;
  onFound: (location: Location) => void;
};

/** At the top left of the map. Finds the visitor and moves the map to them, or says why it can't. */
export default function WhereAmIButton({ visitor, landmarks, isShort, onAsk, onFound }: Props) {
  const [hasPressed, setHasPressed] = useState(false);
  const isWaiting = useRef(false);
  const isFinding = visitor.status === "asking";
  const isFar = visitor.status === "found" && !isAroundTaft(visitor.location, landmarks);

  useEffect(() => {
    if (!isWaiting.current || visitor.status === "asking") return;
    isWaiting.current = false;
    // Moving to someone far away would leave them on a map without any food.
    if (visitor.status === "found" && !isFar) onFound(visitor.location);
  }, [visitor, isFar, onFound]);

  function handleClick() {
    // First, because the answer can come back right away.
    isWaiting.current = true;
    setHasPressed(true);
    onAsk();
  }

  return (
    // Only the button and the message take taps, so the map between them can still be moved.
    <div className="pointer-events-none absolute z-10 top-[10px] left-[10px] flex max-w-[calc(100%-4rem)] flex-wrap items-center gap-2">
      <button
        type="button"
        aria-disabled={isFinding}
        onClick={handleClick}
        className="pointer-events-auto flex min-h-11 min-w-11 justify-center cursor-pointer items-center gap-2 rounded-md border border-line bg-surface px-3 py-2 text-[0.9375rem] font-medium text-ink outline-offset-2 outline-primary transition-colors duration-200 hover:bg-primary-soft active:opacity-70"
      >
        <LuLocateFixed aria-hidden="true" className={`size-5 shrink-0 text-primary ${isFinding ? "motion-safe:animate-pulse" : ""}`} />
        <span className={isShort ? "max-md:sr-only" : ""}>{isFinding ? "Finding you…" : "Show my location"}</span>
      </button>
      {/* An open card says the same on phones. */}
      <p
        role="status"
        className={`pointer-events-auto rounded-md border border-line bg-surface px-3 py-2 text-[0.8125rem] text-ink empty:hidden ${isShort ? "max-md:hidden" : ""}`}
      >
        {hasPressed && visitor.status === "failed" && "We couldn't get your location."}
        {hasPressed && isFar && "You're far from Taft right now."}
      </p>
    </div>
  );
}
