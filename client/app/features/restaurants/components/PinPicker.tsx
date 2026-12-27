import { lazy, Suspense, useEffect, useId, useRef, useState } from "react";
import { LuCircleAlert, LuMapPinCheck } from "react-icons/lu";
import { describePlace, isAroundTaft, type Landmark } from "../domain/landmark.domain";
import type { Location } from "../domain/restaurant.domain";
import { useVisitorLocationOnRequest } from "../hooks/use-visitor-location";
import LocationButton from "./LocationButton";
import { pinMapSize } from "./map-style";
import PinMapMissing from "./PinMapMissing";

const PinMap = lazy(() => import("./PinMap").catch(() => ({ default: PinMapMissing })));

type Props = {
  pin?: Location;
  /** Where the map starts, until there is a pin. */
  start: Location;
  landmarks: readonly Landmark[];
  mistake?: string;
  onPin: (location: Location) => void;
};

/** Tags the exact door: with the location of the phone, or by moving the map under a pin. */
export default function PinPicker({ pin, start, landmarks, mistake, onPin }: Props) {
  const id = useId();
  const { visitor, ask } = useVisitorLocationOnRequest();
  const [hasPressed, setHasPressed] = useState(false);
  const isWaiting = useRef(false);
  const isFar = visitor.status === "found" && !isAroundTaft(visitor.location, landmarks);
  const status = visitor.status === "off" ? "ask" : visitor.status === "found" ? (isFar ? "far" : "ask") : visitor.status;

  useEffect(() => {
    if (!isWaiting.current || visitor.status === "asking") return;
    isWaiting.current = false;
    if (visitor.status === "found" && !isFar) onPin(visitor.location);
  }, [visitor, isFar, onPin]);

  function handleAsk() {
    // First, because the answer can come back right away.
    isWaiting.current = true;
    setHasPressed(true);
    ask();
  }

  return (
    <div role="group" aria-labelledby={id} aria-describedby={`${id}-note`} data-wrong={mistake !== undefined} tabIndex={-1} className="rounded-md outline-offset-4 outline-primary">
      <div className="mb-2 flex flex-wrap items-center justify-between gap-x-4 gap-y-1">
        <p id={id} className="font-medium">
          Pin the exact spot
        </p>
        {/* The home page may have asked before, but its answer only matters here after a press. */}
        <LocationButton isRoomy help={hasPressed ? status : "ask"} onAsk={handleAsk} />
      </div>
      <Suspense fallback={<div className={`rounded-md bg-line/60 ${pinMapSize}`} />}>
        <PinMap target={pin ?? start} landmarks={landmarks} onMove={onPin} />
      </Suspense>
      <p id={`${id}-note`} role="status" className={`mt-1.5 flex gap-1.5 text-sm ${mistake || pin ? "font-medium" : "text-ink-soft"} ${!mistake && pin ? "text-primary" : ""}`}>
        {mistake && <LuCircleAlert aria-hidden="true" className="mt-0.5 size-4 shrink-0" />}
        {!mistake && pin && <LuMapPinCheck aria-hidden="true" className="mt-0.5 size-4 shrink-0" />}
        {mistake ?? (pin ? `Pinned. ${describePlace({ location: pin }, landmarks) ?? ""}. Move the map if the door is somewhere else.` : "Move the map until the pin is on the door.")}
      </p>
    </div>
  );
}
