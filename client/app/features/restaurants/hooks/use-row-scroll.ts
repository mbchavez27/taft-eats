import { useEffect, useRef, useState, type RefObject } from "react";

export type RowScroll = Readonly<{
  rowRef: RefObject<HTMLDivElement | null>;
  hasMoreBefore: boolean;
  hasMoreAfter: boolean;
  checkForMore: () => void;
  scrollByPage: (direction: 1 | -1) => void;
}>;

/** Tracks whether a sideways row has more to show. `rowKey` changes when another row takes its place. */
export function useRowScroll(rowKey: string | undefined): RowScroll {
  const rowRef = useRef<HTMLDivElement>(null);
  const [more, setMore] = useState({ before: false, after: false });

  function checkForMore() {
    const row = rowRef.current;
    if (!row) return;
    // A pixel of slack, because zoomed screens scroll by fractions.
    setMore({
      before: row.scrollLeft > 1,
      after: row.scrollLeft + row.clientWidth < row.scrollWidth - 1,
    });
  }

  useEffect(() => {
    const row = rowRef.current;
    if (!row) return;
    const observer = new ResizeObserver(checkForMore);
    observer.observe(row);
    return () => observer.disconnect();
  }, [rowKey]);

  return {
    rowRef,
    hasMoreBefore: more.before,
    hasMoreAfter: more.after,
    checkForMore,
    scrollByPage: (direction) => rowRef.current?.scrollBy({ left: direction * rowRef.current.clientWidth }),
  };
}
