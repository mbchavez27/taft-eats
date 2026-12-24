import { useId, useLayoutEffect, useRef, useState, type MouseEvent } from "react";
import { flushSync } from "react-dom";
import { LuArrowUpDown, LuStar, LuX } from "react-icons/lu";
import { tallSandButtonStyle } from "~/components/shared/button-style";
import type { StarCounts } from "../domain/restaurant.domain";
import { starShares, viewReviews, type Review, type ReviewSort } from "../domain/review.domain";
import { partTitleStyle } from "./part-title-style";
import ReviewQuote from "./ReviewQuote";
import SelectMenu from "./SelectMenu";

type Props = {
  /** Newest first. */
  reviews: readonly Review[];
  counts: StarCounts;
  /** Starts with only the reviews that gave this many stars. */
  firstStars?: number;
  onClose: () => void;
};

const pageSize = 10;

const sorts: readonly Readonly<{ value: ReviewSort; label: string }>[] = [
  { value: "newest", label: "Newest" },
  { value: "highest", label: "Highest" },
  { value: "lowest", label: "Lowest" },
];

function describeStars(stars: number): string {
  return stars === 1 ? "1 star" : `${stars} stars`;
}

/**
 * Every review of a place, in a wide window in the middle, or the full screen on phones. Its size
 * never depends on how many reviews are left. The browser's own dialog keeps the keyboard inside and closes
 * on Escape. It opens as soon as it is there.
 */
export default function AllReviews({ reviews, counts, firstStars, onClose }: Props) {
  const titleId = useId();
  const dialogRef = useRef<HTMLDialogElement>(null);
  const listRef = useRef<HTMLUListElement>(null);
  const [stars, setStars] = useState(firstStars);
  const [sort, setSort] = useState<ReviewSort>();
  const [shownCount, setShownCount] = useState(pageSize);

  const found = viewReviews(reviews, { stars, sort });
  const shown = found.slice(0, shownCount);
  const nextCount = Math.min(pageSize, found.length - shown.length);

  useLayoutEffect(() => {
    if (!dialogRef.current?.open) dialogRef.current?.showModal();
  }, []);

  function startOver() {
    setShownCount(pageSize);
    dialogRef.current?.scrollTo({ top: 0, behavior: "instant" });
  }

  function handleShowMore() {
    flushSync(() => setShownCount(shown.length + pageSize));
    // The button moves down or disappears, so continue at the first new review.
    listRef.current?.querySelectorAll<HTMLElement>(":scope > li")[shown.length]?.focus({ preventScroll: true });
  }

  function handleClick(event: MouseEvent<HTMLDialogElement>) {
    if (event.target === event.currentTarget) event.currentTarget.close();
  }

  return (
    // The click only closes it from outside. Keyboards have Escape and the close button.
    // eslint-disable-next-line jsx-a11y/click-events-have-key-events, jsx-a11y/no-noninteractive-element-interactions
    <dialog
      ref={dialogRef}
      aria-labelledby={titleId}
      onClick={handleClick}
      onClose={onClose}
      className="m-auto h-dvh max-h-none w-full max-w-none overflow-y-auto overscroll-contain bg-page text-base text-ink opacity-0 shadow-xl transition-[opacity,translate,scale,display,overlay] transition-discrete duration-300 ease-[cubic-bezier(0.32,0.72,0,1)] [scale:0.98] [translate:0_1rem] backdrop:bg-ink/0 backdrop:transition-[background-color,display,overlay] backdrop:transition-discrete backdrop:duration-300 motion-reduce:transition-none motion-reduce:backdrop:transition-none open:opacity-100 open:[scale:1] open:[translate:0_0] open:backdrop:bg-ink/40 md:h-[calc(100dvh-min(6rem,10dvh))] md:w-[calc(100%-6rem)] md:max-w-5xl md:rounded-md starting:open:opacity-0 starting:open:[scale:0.98] starting:open:[translate:0_1rem] starting:open:backdrop:bg-ink/0"
    >
      <div className="min-h-full">
        {/* Stays on top, unless large text or a sideways phone needs the space. */}
        <div className="z-10 border-b border-line bg-page px-5 pt-4 pb-3 md:px-8 md:pt-6 lg:px-12 lg:pt-8 [@media(min-height:32rem)]:sticky [@media(min-height:32rem)]:top-0">
          <div className="flex items-start justify-between gap-4">
            <div className="min-w-0">
              <h2 id={titleId} className={partTitleStyle}>
                All reviews
              </h2>
              <p role="status" className="mt-0.5 text-[0.9375rem] text-ink-soft tabular-nums">
                Showing {shown.length} of {found.length}
                {stars !== undefined && ` with ${describeStars(stars)}`}
              </p>
            </div>
            <button
              type="button"
              aria-label="Close"
              onClick={() => dialogRef.current?.close()}
              className="-mt-2 -mr-3 flex size-11 shrink-0 cursor-pointer items-center justify-center rounded-md transition-colors hover:bg-line/60 active:opacity-70"
            >
              <LuX aria-hidden="true" className="size-6" />
            </button>
          </div>
          <div className="mt-2 -ml-1.5 flex flex-wrap gap-x-3 lg:-ml-2">
            <SelectMenu
              label="Stars"
              name="stars"
              Icon={LuStar}
              value={stars === undefined ? undefined : String(stars)}
              options={starShares(counts)
                .filter(({ count }) => count > 0)
                .map((share) => ({ value: String(share.stars), label: describeStars(share.stars) }))}
              onChange={(value) => {
                setStars(value === "" ? undefined : Number(value));
                startOver();
              }}
            />
            <SelectMenu
              label="Sort by"
              name="sort"
              Icon={LuArrowUpDown}
              value={sort}
              options={sorts}
              onChange={(value) => {
                setSort(sorts.find((option) => option.value === value)?.value);
                startOver();
              }}
            />
          </div>
        </div>
        <div className="px-5 pb-10 md:px-8 lg:px-12">
          <ul ref={listRef} className="divide-y divide-line">
            {shown.map((review, index) => (
              <li
                key={review.id}
                tabIndex={-1}
                style={{ transitionDelay: `${(index % pageSize) * 30}ms` }}
                className="py-7 outline-primary transition-[opacity,translate] duration-400 ease-out motion-reduce:transition-none md:py-9 starting:[translate:0_0.75rem] starting:opacity-0"
              >
                <ReviewQuote review={review} />
              </li>
            ))}
          </ul>
          {nextCount > 0 && (
            <button type="button" onClick={handleShowMore} className={`mt-2 w-full cursor-pointer ${tallSandButtonStyle}`}>
              Show {nextCount} more
            </button>
          )}
        </div>
      </div>
    </dialog>
  );
}
