import type { ReactNode } from "react";
import { LuChevronLeft, LuChevronRight } from "react-icons/lu";
import type { RowScroll } from "../hooks/use-row-scroll";
import ArrowButton from "./ArrowButton";

type Props = {
  /** What the row holds, such as "places". */
  of: string;
  /** The id of its title. */
  labelledBy: string;
  scroll: RowScroll;
  /** List items that set their own width. */
  children: ReactNode;
};

// Mostly outside the items, so they never cover them. Hidden at the ends unless focused.
const arrowStyle =
  "absolute top-1/2 z-10 hidden -translate-y-1/2 bg-surface text-ink shadow-md ring-1 ring-ink/10 transition-opacity aria-disabled:not-focus:opacity-0 aria-disabled:not-focus:pointer-events-none lg:flex";

/** A row that scrolls sideways: swipe on touch screens, arrows on laptops. */
export default function SidewaysRow({ of, labelledBy, scroll, children }: Props) {
  const hasMore = scroll.hasMoreBefore || scroll.hasMoreAfter;

  return (
    <div className="relative">
      {hasMore && (
        <ArrowButton label={`Previous ${of}`} Icon={LuChevronLeft} isEnabled={scroll.hasMoreBefore} className={`-left-5 ${arrowStyle}`} onPress={() => scroll.scrollByPage(-1)} />
      )}
      {/* On phones the row reaches the screen edge. It takes focus so the arrow keys can scroll it.
          `relative` keeps hidden screen reader text inside, or the whole page would scroll sideways. */}
      <div
        ref={scroll.rowRef}
        role="group"
        aria-labelledby={labelledBy}
        tabIndex={0}
        onScroll={scroll.checkForMore}
        className="relative -mx-5 snap-x snap-mandatory scroll-px-5 overflow-x-auto rounded-md px-5 [scrollbar-width:none] motion-safe:scroll-smooth sm:mx-0 sm:scroll-px-0 sm:px-0"
      >
        <ul className="flex items-start gap-x-3">{children}</ul>
      </div>
      {hasMore && (
        <ArrowButton label={`Next ${of}`} Icon={LuChevronRight} isEnabled={scroll.hasMoreAfter} className={`-right-5 ${arrowStyle}`} onPress={() => scroll.scrollByPage(1)} />
      )}
    </div>
  );
}
