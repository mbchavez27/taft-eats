import type { Restaurant } from "../domain/restaurant.domain";
import { formatReviewDate, type Review } from "../domain/review.domain";
import StarBars from "./StarBars";

type Props = { rating: Restaurant["rating"]; reviews: readonly Review[] };

export default function ReviewList({ rating, reviews }: Props) {
  if (!rating) return <p className="text-ink-soft">No reviews yet.</p>;

  return (
    // Side by side when both fit, one under the other when they don't.
    <div className="flex flex-wrap gap-x-16 gap-y-10 md:text-lg xl:gap-x-20">
      <div className="min-w-0 grow basis-72">
        <p className="mb-4 flex items-baseline gap-2 tabular-nums">
          <span className="text-4xl font-bold md:text-5xl tracking-tight">{rating.average.toFixed(1)}</span>
          <span className="text-ink-soft">
            out of 5, {rating.reviewCount} reviews
          </span>
        </p>
        <StarBars counts={rating.starCounts} />
      </div>
      <div className="min-w-0 grow-3 basis-88">
        <h3 className="text-lg font-semibold text-primary md:text-xl">Latest reviews</h3>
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
  );
}
