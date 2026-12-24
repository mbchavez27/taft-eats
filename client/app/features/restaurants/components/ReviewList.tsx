import type { Restaurant } from "../domain/restaurant.domain";
import { formatReviewDate, type Review } from "../domain/review.domain";
import { partTitleStyle } from "./part-title-style";
import StarBars from "./StarBars";

type Props = { rating: Restaurant["rating"]; reviews: readonly Review[] };

export default function ReviewList({ rating, reviews }: Props) {
  if (!rating) return <p className="text-ink-soft">No reviews yet.</p>;

  return (
    // Side by side when both fit. Otherwise one under the other, with a line between them.
    <div className="@container md:text-lg">
      <div className="flex flex-col gap-10 md:gap-12 @min-[44rem]:flex-row @min-[44rem]:gap-16 xl:@min-[44rem]:gap-20">
        <div className="min-w-0 @min-[44rem]:grow @min-[44rem]:basis-72">
          <h3 className={`mb-4 md:mb-5 ${partTitleStyle}`}>Ratings</h3>
          <p className="mb-4 flex items-baseline gap-2 tabular-nums">
            <span className="text-4xl font-bold md:text-5xl tracking-tight">{rating.average.toFixed(1)}</span>
            <span className="text-ink-soft">
              out of 5, {rating.reviewCount} reviews
            </span>
          </p>
          <StarBars counts={rating.starCounts} />
        </div>
        <div className="min-w-0 border-t border-line pt-10 md:pt-12 @min-[44rem]:grow-3 @min-[44rem]:basis-88 @min-[44rem]:border-t-0 @min-[44rem]:pt-0">
          <h3 className={partTitleStyle}>Latest reviews</h3>
          <ul>
            {reviews.map((review) => (
              <li key={review.id} className="border-b border-line py-5 last:border-b-0">
                <p className="flex flex-wrap items-baseline gap-x-3 text-sm text-ink-soft tabular-nums md:text-base">
                  <span className="font-semibold text-ink">{review.author}</span>
                  <span>
                    <span aria-hidden="true">★ </span>
                    {review.stars}
                    <span className="sr-only"> out of 5 stars</span>
                  </span>
                  <time dateTime={review.date}>{formatReviewDate(review.date)}</time>
                </p>
                <p className="mt-1.5 leading-relaxed">{review.text}</p>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}
