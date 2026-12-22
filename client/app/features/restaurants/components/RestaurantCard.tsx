import { describeHours, formatPriceRange, type Restaurant } from "../domain/restaurant.domain";

type Props = { restaurant: Restaurant };

/** More would crowd the photo. */
const maxTags = 2;

/**
 * The photo fills the card, with only the name, price and rating on top. The rest slides up on
 * hover, on keyboard focus, or on a tap. Screen readers always get everything.
 */
export default function RestaurantCard({ restaurant }: Props) {
  const { name, cuisine, price, rating, walkMinutes, tags, isOpen } = restaurant;

  return (
    // It takes focus so people without a mouse can see the details too.
    <article
      tabIndex={0}
      className="group relative isolate grid w-full grid-cols-1 overflow-clip rounded-md bg-line text-[0.8125rem] text-surface -outline-offset-4 outline-surface"
    >
      {/* Gives the card its shape. The words share its space, so the card grows if they need more. */}
      <div
        aria-hidden="true"
        className="col-start-1 row-start-1 aspect-4/3 min-[22.5rem]:aspect-square sm:aspect-4/3"
      />
      <div aria-hidden="true" className={`absolute inset-0 -z-10 ${isOpen ? "bg-black/40" : "bg-black/60"}`} />
      {/* The darker part belongs to the words, so they stay readable on any photo, however long the
          name is. The space above them is where it fades out. */}
      <div className="col-start-1 row-start-1 self-end bg-[linear-gradient(to_top,rgb(0_0_0/0.6),rgb(0_0_0/0.45)_calc(100%-2rem),transparent)] px-3 pt-8 pb-3 sm:px-4 sm:pb-3.5">
        <h3 className="text-[0.9375rem] leading-snug font-bold sm:text-base">{name}</h3>
        <p className="tabular-nums">
          {formatPriceRange(price)}
          {rating && (
            <>
              {" "}
              · <span aria-hidden="true">★ </span>
              <span className="sr-only">Rated </span>
              {rating.average.toFixed(1)}
            </>
          )}
          {!isOpen && <span className="font-semibold"> · Closed</span>}
        </p>
        <div className="grid grid-rows-[0fr] opacity-0 transition-[grid-template-rows,opacity] duration-300 ease-[cubic-bezier(0.32,0.72,0,1)] group-hover:grid-rows-[1fr] group-hover:opacity-100 group-focus-visible:grid-rows-[1fr] group-focus-visible:opacity-100 pointer-coarse:group-focus:grid-rows-[1fr] pointer-coarse:group-focus:opacity-100">
          <div className="min-h-0 overflow-hidden tabular-nums">
            <p>
              {cuisine} · {walkMinutes} min walk
            </p>
            <p>
              {rating ? `${rating.reviewCount} reviews` : "No reviews yet"}
              {isOpen && ` · ${describeHours(restaurant)}`}
            </p>
            {tags.length > 0 && (
              <p className="mt-2 flex flex-wrap gap-1.5 text-xs font-medium">
                {tags.slice(0, maxTags).map((tag) => (
                  <span key={tag} className="rounded-sm bg-black/50 px-1.5 py-0.5">
                    {tag}
                  </span>
                ))}
              </p>
            )}
          </div>
        </div>
      </div>
    </article>
  );
}
