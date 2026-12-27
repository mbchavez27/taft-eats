import FoodAvatar from "~/components/shared/FoodAvatar";
import { formatReviewDate, type Review } from "../domain/review.domain";
import Stars from "./Stars";
import StudentLink from "./StudentLink";

type Props = {
  review: Review;
  /**
   * Larger words, cut off after 6 lines. For a few reviews next to each other. Otherwise the person
   * stands to the left of the words from tablets up, for a long list.
   */
  isFeatured?: boolean;
};

const featuredStyle =
  "line-clamp-6 text-lg leading-relaxed font-medium tracking-[-0.01em] max-[12rem]:line-clamp-none md:text-xl md:leading-relaxed";

/** One review: the stars, then what they said, then who said it. */
export default function ReviewQuote({ review, isFeatured = false }: Props) {
  const { authorId, author, stars, text, date } = review;

  return (
    <article className={isFeatured ? "flex h-full flex-col" : "md:grid md:grid-cols-[12rem_1fr] md:gap-x-8 lg:grid-cols-[14rem_1fr]"}>
      <div className={isFeatured ? undefined : "md:col-start-2"}>
        <Stars stars={stars} className={isFeatured ? "size-5" : "size-4"} />
        <p
          className={`mt-3 text-pretty wrap-break-word whitespace-pre-line ${isFeatured ? featuredStyle : "max-w-prose text-base leading-relaxed md:text-lg md:leading-relaxed"}`}
        >
          {text}
        </p>
      </div>
      {/* At the bottom, so the names line up when the reviews are side by side. */}
      <div className={`relative flex items-start gap-3 ${isFeatured ? "mt-auto pt-6" : "pt-4 md:col-start-1 md:row-start-1 md:self-start md:pt-0"}`}>
        <FoodAvatar name={author} />
        <div className="min-w-0 text-[0.9375rem] leading-snug">
          <p className="font-bold wrap-break-word">
            <StudentLink id={authorId} name={author} />
          </p>
          <time dateTime={date} className="text-ink-soft tabular-nums">
            {formatReviewDate(date)}
          </time>
        </div>
      </div>
    </article>
  );
}
