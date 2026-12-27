import { useState } from "react";
import { LuArrowRight } from "react-icons/lu";
import { arrowIconStyle, solidButtonStyle } from "~/components/shared/button-style";
import PageLink from "~/components/shared/PageLink";
import type { Restaurant } from "../domain/restaurant.domain";
import { formatReviewDate, type Review } from "../domain/review.domain";
import PlaceThumb from "./PlaceThumb";
import RestaurantLink from "./RestaurantLink";
import Stars from "./Stars";
import { thumbLinkStyle } from "./thumb-link-style";
import ViewMoreButton from "./ViewMoreButton";

type Props = { reviews: readonly Review[]; restaurants: readonly Restaurant[] };

const firstCount = 5;

/** What someone wrote, each with the photo of its place. For your own page and everyone else's. */
export default function YourReviews({ reviews, restaurants }: Props) {
  const [isExpanded, setIsExpanded] = useState(false);

  if (reviews.length === 0) {
    return (
      <>
        <p className="text-pretty text-ink-soft">No reviews yet. Tell other students about a place you know.</p>
        <PageLink to="/" className={`mt-5 ${solidButtonStyle}`}>
          Find a place to eat
          <LuArrowRight aria-hidden="true" className={arrowIconStyle} />
        </PageLink>
      </>
    );
  }

  return (
    <>
      <ul className="divide-y divide-line">
        {(isExpanded ? reviews : reviews.slice(0, firstCount)).map(({ id, restaurantId, stars, text, date }) => {
          const place = restaurants.find((restaurant) => restaurant.id === restaurantId);
          return (
            <li key={id} className="py-7 first:pt-0 last:pb-0">
              <div className="group relative flex gap-4 md:gap-5">
                <PlaceThumb photos={place?.photos} />
                <div className="min-w-0 flex-1">
                  {place && (
                    <>
                      <h3 className="text-lg leading-snug font-bold tracking-tight wrap-break-word md:text-xl">
                        <RestaurantLink restaurantId={restaurantId} className={thumbLinkStyle}>
                          {place.name}
                        </RestaurantLink>
                      </h3>
                      <p className="text-[0.9375rem] text-ink-soft">{place.cuisine}</p>
                    </>
                  )}
                  <div className="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1">
                    <Stars stars={stars} className="size-5" />
                    <time dateTime={date} className="text-[0.9375rem] text-ink-soft tabular-nums">
                      {formatReviewDate(date)}
                    </time>
                  </div>
                </div>
              </div>
              <p className="mt-4 max-w-prose text-lg leading-relaxed text-pretty wrap-anywhere whitespace-pre-line">{text}</p>
            </li>
          );
        })}
      </ul>
      {reviews.length > firstCount && (
        <div className="mt-5">
          <ViewMoreButton isExpanded={isExpanded} onToggle={() => setIsExpanded(!isExpanded)} />
        </div>
      )}
    </>
  );
}
