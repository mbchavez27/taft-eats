import { useEffect, useLayoutEffect, useRef, useState, type KeyboardEvent } from "react";
import { LuX } from "react-icons/lu";
import type { Photo } from "../domain/restaurant.domain";
import { usePhotoSwipe } from "../hooks/use-photo-swipe";
import PageArrows from "./PageArrows";
import ZoomablePhoto from "./ZoomablePhoto";

type Props = {
  photos: readonly Photo[];
  /** Counts from 1. */
  firstPage: number;
  onClose: (lastPage: number) => void;
};

/**
 * The menu full screen, one page at a time. The browser's own dialog keeps the keyboard inside and
 * closes on Escape.
 */
export default function MenuViewer({ photos, firstPage, onClose }: Props) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const swipe = usePhotoSwipe(firstPage);
  const [isZoomed, setIsZoomed] = useState(false);

  useLayoutEffect(() => {
    if (!dialogRef.current?.open) dialogRef.current?.showModal();
    // It has no width before it opens, so only now can it move to the right page.
    swipe.goTo(firstPage, "instant");
    // eslint-disable-next-line react-hooks/exhaustive-deps -- Only when it opens. Later, the visitor picks the page.
  }, []);

  // Turning the phone changes how much fits, so start again from the whole page.
  useEffect(() => {
    const zoomOut = () => setIsZoomed(false);
    window.addEventListener("resize", zoomOut);
    return () => window.removeEventListener("resize", zoomOut);
  }, []);

  function goTo(page: number) {
    setIsZoomed(false);
    swipe.goTo(page);
  }

  function handleKeyDown(event: KeyboardEvent) {
    const step = { ArrowLeft: -1, ArrowRight: 1 }[event.key];
    // While zoomed in, the arrow keys move around the page.
    if (!step || isZoomed) return;
    event.preventDefault();
    const next = swipe.page + step;
    if (next >= 1 && next <= photos.length) goTo(next);
  }

  return (
    <dialog
      ref={dialogRef}
      aria-label="Menu pictures"
      onClose={() => onClose(swipe.page)}
      onKeyDown={handleKeyDown}
      className="m-0 h-dvh max-h-none w-screen max-w-none bg-ink text-surface transition-opacity duration-200 starting:open:opacity-0 [&_:focus-visible]:outline-surface"
    >
      <div className="flex h-full flex-col">
        <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2 px-2 py-3 md:px-5">
          <button
            type="button"
            onClick={() => dialogRef.current?.close()}
            className="flex h-11 cursor-pointer items-center gap-2 rounded-md px-3 font-medium transition-colors hover:bg-surface/10 active:opacity-70"
          >
            <LuX aria-hidden="true" className="size-5" />
            Close
          </button>
          {photos.length > 1 && (
            <PageArrows of="menu page" page={swipe.page} pageCount={photos.length} onChange={goTo} isOnPhoto />
          )}
        </div>
        {/* Holds still while zoomed in, so dragging moves around the page instead of to the next one. */}
        <div
          ref={swipe.stripRef}
          onScroll={swipe.followScroll}
          onPointerDown={swipe.takeOver}
          onWheel={swipe.takeOver}
          className={`flex min-h-0 grow snap-x snap-mandatory overscroll-contain [scrollbar-width:none] motion-safe:scroll-smooth ${isZoomed ? "overflow-hidden" : "overflow-x-auto overflow-y-hidden"}`}
        >
          {photos.map((photo, index) => (
            <div key={index} className="h-full w-full shrink-0 snap-start snap-always">
              <ZoomablePhoto
                photo={photo}
                name={`page ${index + 1}`}
                isCurrent={index + 1 === swipe.page}
                isNear={Math.abs(index + 1 - swipe.page) <= 1}
                isZoomed={isZoomed && index + 1 === swipe.page}
                onZoomChange={setIsZoomed}
              />
            </div>
          ))}
        </div>
        <p aria-hidden="true" className="px-5 py-3 text-center text-[0.9375rem] [@media(max-height:30rem)]:hidden">
          {isZoomed && "Drag to move around. "}
          <span className="pointer-fine:hidden">Tap</span>
          <span className="hidden pointer-fine:inline">Click</span>
          {isZoomed ? " to zoom out." : " the menu to zoom in."}
        </p>
      </div>
    </dialog>
  );
}
