import { useRef, useState, type RefObject } from "react";

export type PhotoSwipe = Readonly<{
  stripRef: RefObject<HTMLDivElement | null>;
  /** Counts from 1. */
  page: number;
  /** Slides there, or shows it right away when `instant`. */
  goTo: (page: number, behavior?: ScrollBehavior) => void;
  /** Call when the strip scrolls. */
  followScroll: () => void;
  /** Call when someone touches the strip or turns the wheel on it. */
  takeOver: () => void;
}>;

/** Which photo of a sideways strip is showing, whether someone swipes it or presses an arrow. */
export function usePhotoSwipe(firstPage = 1): PhotoSwipe {
  const stripRef = useRef<HTMLDivElement>(null);
  const [page, setPage] = useState(firstPage);
  // Set while an arrow's move is on its way, so the number doesn't jump back in between.
  const target = useRef<number>(undefined);

  function followScroll() {
    const strip = stripRef.current;
    if (!strip?.clientWidth) return;
    const shown = Math.round(strip.scrollLeft / strip.clientWidth) + 1;
    if (target.current !== undefined && shown !== target.current) return;
    target.current = undefined;
    setPage(shown);
  }

  return {
    stripRef,
    page,
    goTo: (next, behavior = "auto") => {
      const strip = stripRef.current;
      if (!strip) return;
      target.current = next;
      setPage(next);
      strip.scrollTo({ left: (next - 1) * strip.clientWidth, behavior });
    },
    followScroll,
    takeOver: () => {
      target.current = undefined;
    },
  };
}
