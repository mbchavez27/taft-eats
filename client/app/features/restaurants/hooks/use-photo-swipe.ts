import { useRef, useState, type RefObject } from "react";

export type PhotoSwipe = Readonly<{
  stripRef: RefObject<HTMLDivElement | null>;
  /** Counts from 1. */
  page: number;
  goTo: (page: number) => void;
  /** Call when the strip scrolls. */
  followScroll: () => void;
  /** Call when someone touches the strip or turns the wheel on it. */
  takeOver: () => void;
}>;

/** Which photo of a sideways strip is showing, whether someone swipes it or presses an arrow. */
export function usePhotoSwipe(): PhotoSwipe {
  const stripRef = useRef<HTMLDivElement>(null);
  const [page, setPage] = useState(1);
  // Set while an arrow's move is on its way, so the number doesn't jump back in between.
  const target = useRef<number>(undefined);

  function followScroll() {
    const strip = stripRef.current;
    if (!strip) return;
    const shown = Math.round(strip.scrollLeft / strip.clientWidth) + 1;
    if (target.current !== undefined && shown !== target.current) return;
    target.current = undefined;
    setPage(shown);
  }

  return {
    stripRef,
    page,
    goTo: (next) => {
      const strip = stripRef.current;
      if (!strip) return;
      target.current = next;
      setPage(next);
      strip.scrollTo({ left: (next - 1) * strip.clientWidth });
    },
    followScroll,
    takeOver: () => {
      target.current = undefined;
    },
  };
}
