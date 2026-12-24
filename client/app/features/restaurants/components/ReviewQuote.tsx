import { formatReviewDate, type Review } from "../domain/review.domain";
import FoodAvatar from "./FoodAvatar";
import Stars from "./Stars";

type Props = {
  review: Review;
  /** Larger words, cut off after 6 lines. For a few reviews next to each other. */
  isFeatured?: boolean;
};

const featuredStyle =
  "line-clamp-6 text-lg leading-relaxed font-medium tracking-[-0.01em] max-[12rem]:line-clamp-none md:text-xl md:leading-relaxed";

/** One review: the stars, then what they said, then who said it. */
export default function ReviewQuote({ review, isFeatured = false }: Props) {
  const { author, stars, text, date } = review;

  return (
    <article className="flex h-full flex-col">
      <Stars stars={stars} className={isFeatured ? "size-5" : "size-4"} />
      <p
        className={`mt-3 text-pretty wrap-break-word ${isFeatured ? featuredStyle : "text-base leading-relaxed md:text-lg md:leading-relaxed"}`}
      >
        {text}
      </p>
      {/* At the bottom, so the names line up when the reviews are side by side. */}
      <div className={`mt-auto flex items-center gap-3 ${isFeatured ? "pt-6" : "pt-4"}`}>
        <FoodAvatar name={author} />
        <div className="min-w-0 text-[0.9375rem] leading-snug">
          <p className="font-bold wrap-break-word">{author}</p>
          <time dateTime={date} className="text-ink-soft tabular-nums">
            {formatReviewDate(date)}
          </time>
        </div>
      </div>
    </article>
  );
}
