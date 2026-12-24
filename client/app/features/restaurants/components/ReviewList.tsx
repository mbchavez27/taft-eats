import { useRef, useState, type ReactNode } from "react";
import { LuArrowRight } from "react-icons/lu";
import { sandButtonStyle } from "~/components/shared/button-style";
import type { Restaurant } from "../domain/restaurant.domain";
import { happyPercent, type Review } from "../domain/review.domain";
import AllReviews from "./AllReviews";
import { partTitleStyle } from "./part-title-style";
import ReviewQuote from "./ReviewQuote";
import StarBars from "./StarBars";
import Stars from "./Stars";

type Props = {
  rating: Restaurant["rating"];
  /** Newest first. */
  reviews: readonly Review[];
  /** The one written since the page was loaded. It fades in. */
  postedId?: string;
  /** The way to write one, between the rating and the reviews. */
  writing: ReactNode;
};

const latestCount = 3;

/** The rating, a way to write a review, the newest few, and a window with all of them. */
export default function ReviewList({ rating, reviews, postedId, writing }: Props) {
  /** A new number each time, so the window starts fresh. It stays after closing, so it can fade out. */
  const [opened, setOpened] = useState<Readonly<{ visit: number; stars?: number }>>();
  const openerRef = useRef<HTMLButtonElement>(null);

  function openAll(button: HTMLButtonElement, stars?: number) {
    openerRef.current = button;
    setOpened({ visit: (opened?.visit ?? 0) + 1, stars });
  }

  return (
    <div className="space-y-10 md:space-y-12">
      {rating ? (
        <div>
          <h3 className={partTitleStyle}>Ratings</h3>
          <div className="mt-5 grid grid-cols-1 items-center gap-x-16 gap-y-5 md:mt-6 lg:grid-cols-2 xl:gap-x-20">
            <div className="flex flex-wrap items-center gap-x-6 gap-y-4 md:gap-x-8">
              <p aria-hidden="true" className="text-7xl leading-none font-bold tracking-tighter text-primary tabular-nums md:text-8xl">
                {rating.average.toFixed(1)}
              </p>
              <div className="text-[0.9375rem] tabular-nums">
                <Stars stars={rating.average} className="size-6" />
                <p className="mt-2 font-bold">
                  {rating.reviewCount} {rating.reviewCount === 1 ? "review" : "reviews"}
                </p>
                <p className="text-ink-soft">{happyPercent(rating.starCounts)}% gave 4 or 5 stars</p>
              </div>
            </div>
            {/* The line stands in the middle of the space between the two, like the ones between reviews. */}
            <div className="relative lg:before:absolute lg:before:inset-y-0 lg:before:-left-8 lg:before:w-px lg:before:bg-line xl:before:-left-10">
              <StarBars counts={rating.starCounts} onChoose={(stars, button) => openAll(button, stars)} />
            </div>
          </div>
        </div>
      ) : (
        <p className="text-ink-soft md:text-lg">No reviews yet.</p>
      )}
      <div className="border-t border-line pt-10 md:pt-12">{writing}</div>
      {rating && (
        <div className="border-t border-line pt-10 md:pt-12">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <h3 className={partTitleStyle}>Latest reviews</h3>
            {/* Taller than the title, but the space around stays the same as without it. */}
            <button type="button" aria-haspopup="dialog" onClick={(event) => openAll(event.currentTarget)} className={`-my-2 ${sandButtonStyle}`}>
              See all {reviews.length}
              <LuArrowRight aria-hidden="true" className="size-4 shrink-0" />
            </button>
          </div>
          <ul className="mt-6 grid grid-cols-1 gap-x-16 max-lg:divide-y max-lg:divide-line md:mt-8 lg:grid-cols-3 xl:gap-x-20">
            {reviews.slice(0, latestCount).map((review) => (
              // The line stands in the middle of the space between two columns.
              <li
                key={review.id}
                className={`relative max-lg:py-8 max-lg:first:pt-0 max-lg:last:pb-0 lg:not-first:before:absolute lg:not-first:before:inset-y-0 lg:not-first:before:-left-8 lg:not-first:before:w-px lg:not-first:before:bg-line xl:not-first:before:-left-10 ${review.id === postedId ? "transition-opacity duration-700 motion-reduce:transition-none starting:opacity-0" : ""}`}
              >
                <ReviewQuote review={review} isFeatured />
              </li>
            ))}
          </ul>
        </div>
      )}
      {opened && rating && (
        <AllReviews
          key={opened.visit}
          reviews={reviews}
          counts={rating.starCounts}
          firstStars={opened.stars}
          // Safari doesn't return to a button that was tapped.
          onClose={() => openerRef.current?.focus({ preventScroll: true })}
        />
      )}
    </div>
  );
}
