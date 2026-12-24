import type { Photo } from "../domain/restaurant.domain";
import type { PhotoSwipe } from "../hooks/use-photo-swipe";
import PlacePhoto from "./PlacePhoto";

type Props = { of: string; photos: readonly Photo[]; swipe: PhotoSwipe };

/** Photos that fill the box one at a time. Swipe sideways to see the next. It never moves by itself. */
export default function PhotoStrip({ of, photos, swipe }: Props) {
  if (photos.length <= 1) {
    return (
      <div aria-hidden="true" className="absolute inset-0">
        <PlacePhoto photo={photos[0]} sizes="100vw" load="first" />
        <Shade />
      </div>
    );
  }

  return (
    // It takes focus so the arrow keys can scroll it.
    <div
      ref={swipe.stripRef}
      role="group"
      aria-label={`Photos of ${of}`}
      tabIndex={0}
      onScroll={swipe.followScroll}
      onPointerDown={swipe.takeOver}
      onWheel={swipe.takeOver}
      className="absolute inset-0 flex snap-x snap-mandatory overflow-x-auto overflow-y-hidden overscroll-x-contain -outline-offset-4 outline-surface [scrollbar-width:none] motion-safe:scroll-smooth"
    >
      {photos.map((photo, index) => (
        <div key={photo.small} className="relative w-full shrink-0 snap-start snap-always overflow-clip">
          <PlacePhoto
            photo={photo}
            sizes="100vw"
            load={index === 0 ? "first" : "next"}
            alt={`Photo ${index + 1} of ${photos.length}`}
          />
          <Shade />
        </div>
      ))}
    </div>
  );
}

/** Darkens a photo enough to read the words on top of it. */
function Shade() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none relative size-full bg-[linear-gradient(to_top,rgb(0_0_0/0.65),rgb(0_0_0/0.35)_60%,transparent),linear-gradient(rgb(0_0_0/0.4),rgb(0_0_0/0.4))]"
    />
  );
}
