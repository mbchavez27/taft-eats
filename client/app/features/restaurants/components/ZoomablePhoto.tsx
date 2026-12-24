import { useLayoutEffect, useRef, useState, type MouseEvent, type PointerEvent } from "react";
import type { Photo } from "../domain/restaurant.domain";
import { sourcesOf } from "./photo-sources";

type Props = {
  photo: Photo;
  /** Such as "page 2". */
  name: string;
  isCurrent: boolean;
  /** At most one swipe away, so it should be ready. */
  isNear: boolean;
  isZoomed: boolean;
  onZoomChange: (isZoomed: boolean) => void;
};

/** How much larger than the whole page. Enough to read small prices on a phone. */
const zoom = 2.5;

/** A mouse that moves less than this was a click. */
const dragPx = 5;

type Zoomed = Readonly<{ width: number; height: number; left: number; top: number }>;

/** Shows the whole picture. A tap zooms in on that spot, and another zooms out. */
export default function ZoomablePhoto({ photo, name, isCurrent, isNear, isZoomed, onZoomChange }: Props) {
  const boxRef = useRef<HTMLDivElement>(null);
  const imageRef = useRef<HTMLImageElement>(null);
  const draggedPx = useRef(0);
  const [zoomed, setZoomed] = useState<Zoomed>();

  // After it has grown, bring the tapped spot into view.
  useLayoutEffect(() => {
    if (isZoomed && zoomed) boxRef.current?.scrollTo({ left: zoomed.left, top: zoomed.top, behavior: "instant" });
  }, [isZoomed, zoomed]);

  function handleClick(event: MouseEvent) {
    const wasDrag = draggedPx.current > dragPx;
    draggedPx.current = 0;
    if (wasDrag) return;
    if (isZoomed) return onZoomChange(false);

    const box = boxRef.current?.getBoundingClientRect();
    const image = imageRef.current;
    if (!box || !image?.naturalWidth) return;
    const fit = Math.min(box.width / image.naturalWidth, box.height / image.naturalHeight);
    const fitWidth = image.naturalWidth * fit;
    const fitHeight = image.naturalHeight * fit;
    // On a sideways phone the whole page is tiny, so there it at least fills the width.
    const scale = Math.max(zoom, box.width / fitWidth);
    // Keyboards have no spot, so they start at the top left, where reading starts.
    const isKeyboard = event.detail === 0;
    const x = isKeyboard ? 0 : event.clientX - box.left;
    const y = isKeyboard ? 0 : event.clientY - box.top;
    setZoomed({
      width: fitWidth * scale,
      height: fitHeight * scale,
      left: (x - (box.width - fitWidth) / 2) * scale - x,
      top: (y - (box.height - fitHeight) / 2) * scale - y,
    });
    onZoomChange(true);
  }

  // Fingers already drag a scrolling box. A mouse doesn't, so move it by hand.
  function handlePointerMove(event: PointerEvent) {
    if (!isZoomed || event.pointerType !== "mouse" || event.buttons !== 1) return;
    draggedPx.current += Math.abs(event.movementX) + Math.abs(event.movementY);
    boxRef.current?.scrollBy({ left: -event.movementX, top: -event.movementY, behavior: "instant" });
  }

  return (
    <div
      ref={boxRef}
      onPointerDown={() => {
        draggedPx.current = 0;
      }}
      onPointerMove={handlePointerMove}
      // Only scrolls while zoomed in. Otherwise swipes must reach the row of pages around it.
      className={`flex size-full ${isZoomed ? "overflow-auto overscroll-contain" : "overflow-clip"}`}
    >
      <button
        type="button"
        aria-label={`Zoom ${isZoomed ? "out of" : "in on"} ${name}`}
        tabIndex={isCurrent ? undefined : -1}
        onClick={handleClick}
        style={isZoomed ? { width: zoomed?.width, height: zoomed?.height } : undefined}
        className={`relative m-auto block shrink-0 -outline-offset-4 ${isZoomed ? "cursor-grab active:cursor-grabbing" : "size-full cursor-zoom-in"}`}
      >
        <img
          ref={imageRef}
          {...sourcesOf(photo)}
          sizes={isZoomed ? `${Math.round(zoomed?.width ?? 0)}px` : "min(100vw, 75vh)"}
          alt=""
          loading={isNear ? "eager" : "lazy"}
          draggable={false}
          // The row already downloaded the small one, so it shows until the sharp one arrives.
          style={{ backgroundImage: `url("${photo.small}")` }}
          className="size-full bg-contain bg-center bg-no-repeat object-contain"
        />
      </button>
    </div>
  );
}
