import { useEffect, useId, useRef, useState } from "react";
import type { IconType } from "react-icons";
import { LuChevronLeft, LuChevronRight } from "react-icons/lu";
import { Link } from "react-router";
import type { FeedSection } from "../domain/feed-sections.domain";
import RestaurantCard from "./RestaurantCard";

type Props = { section: FeedSection };

/** One theme as a row that scrolls sideways: swipe on touch screens, arrows on laptops. */
export default function FeedSectionRow({ section: { title, restaurants, filter } }: Props) {
  const titleId = useId();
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
  }, []);

  function scrollByPage(direction: 1 | -1) {
    rowRef.current?.scrollBy({ left: direction * rowRef.current.clientWidth });
  }

  return (
    <section aria-labelledby={titleId}>
      <div className="flex min-h-11 items-center gap-1">
        <h2 id={titleId} className="mr-auto text-lg font-bold tracking-tight">
          {title}
        </h2>
        {filter && (
          <Link
            to={`/?${filter.param}=${filter.value}`}
            aria-label={`See all, ${title}`}
            className="flex h-11 items-center rounded-md px-2 text-[0.8125rem] font-medium text-primary active:opacity-70"
          >
            See all
          </Link>
        )}
        {(more.before || more.after) && (
          <div className="hidden lg:flex">
            <ArrowButton label={`Previous, ${title}`} Icon={LuChevronLeft} isEnabled={more.before} onPress={() => scrollByPage(-1)} />
            <ArrowButton label={`Next, ${title}`} Icon={LuChevronRight} isEnabled={more.after} onPress={() => scrollByPage(1)} />
          </div>
        )}
      </div>
      {/* On phones the row reaches the screen edge. It takes focus so the arrow keys can scroll it.
          `relative` keeps hidden screen reader text inside, or the whole page would scroll sideways. */}
      <div
        ref={rowRef}
        role="group"
        aria-labelledby={titleId}
        tabIndex={0}
        onScroll={checkForMore}
        className="relative -mx-5 mt-1 snap-x snap-mandatory scroll-px-5 overflow-x-auto rounded-md px-5 [scrollbar-width:none] motion-safe:scroll-smooth sm:mx-0 sm:scroll-px-0 sm:px-0"
      >
        <ul className="flex items-start gap-x-3">
          {restaurants.map((restaurant) => (
            <li
              key={restaurant.id}
              className="w-[75%] shrink-0 snap-start min-[22.5rem]:w-[45%] md:w-[31%] lg:w-[calc((100%-1.5rem)/3)] xl:w-[calc((100%-2.25rem)/4)] 2xl:w-[calc((100%-3rem)/5)]"
            >
              <RestaurantCard restaurant={restaurant} />
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

type ArrowButtonProps = { label: string; Icon: IconType; isEnabled: boolean; onPress: () => void };

/** Uses `aria-disabled`, because a truly disabled button would drop keyboard focus at the end of the row. */
function ArrowButton({ label, Icon, isEnabled, onPress }: ArrowButtonProps) {
  return (
    <button
      type="button"
      aria-label={label}
      aria-disabled={!isEnabled}
      onClick={() => {
        if (isEnabled) onPress();
      }}
      className="flex size-9 cursor-pointer items-center justify-center rounded-md text-ink transition-colors hover:bg-line/60 active:opacity-70 aria-disabled:cursor-default aria-disabled:opacity-30 aria-disabled:hover:bg-transparent"
    >
      <Icon aria-hidden="true" className="size-5" />
    </button>
  );
}
