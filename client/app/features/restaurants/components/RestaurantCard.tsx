import { describeHours, formatPeso, formatPriceRange, type MenuItem, type Restaurant } from "../domain/restaurant.domain";
import { useOpenedCard, type CardList } from "../hooks/use-opened-card";
import ClaimBadge from "./ClaimBadge";
import PlacePhoto from "./PlacePhoto";
import RestaurantLink from "./RestaurantLink";

type Props = {
  restaurant: Restaurant;
  list: CardList;
  /** The dish someone searched for, when that is why this place shows up. */
  matchingDish?: MenuItem;
};

/** More would crowd the photo. */
const maxTags = 2;

/**
 * The photo fills the card, with only the name, price and rating on top,
 * plus the dish someone searched for. The rest slides up on
 * hover or keyboard focus, and a click or tap opens the page, with the photo growing
 * into it. Screen readers always get everything.
 */
export default function RestaurantCard({ restaurant, list, matchingDish }: Props) {
  const { id, name, cuisine, price, rating, walkMinutes, tags, isOpen, isClaimed, photos } = restaurant;
  const { cardRef, nameRef, isMoving, isNameMoving, markOpened } = useOpenedCard(id, list);

  return (
    <article
      ref={cardRef}
      className="group relative isolate grid w-full grid-cols-1 overflow-clip rounded-md text-[0.8125rem] text-surface -outline-offset-4 outline-surface has-active:opacity-85 has-focus-visible:outline-2"
    >
      {/* Gives the card its shape. The words share its space, so the card grows if they need more. */}
      <div
        aria-hidden="true"
        className="col-start-1 row-start-1 aspect-4/3 min-[22.5rem]:aspect-square sm:aspect-4/3"
      />
      <div
        aria-hidden="true"
        className={`absolute inset-0 -z-10 bg-line ${isMoving ? "[view-transition-name:restaurant-photo]" : ""}`}
      >
        <PlacePhoto photo={photos?.[0]} sizes="(min-width: 80rem) 22vw, (min-width: 48rem) 30vw, 50vw" />
        <div className={`relative size-full ${isOpen ? "bg-black/40" : "bg-black/60"}`} />
      </div>
      {/* The darker part belongs to the words, so they stay readable on any photo, however long the
          name is. The space above them is where it fades out. */}
      <div
        className={`col-start-1 row-start-1 self-end bg-[linear-gradient(to_top,rgb(0_0_0/0.6),rgb(0_0_0/0.45)_calc(100%-2.5rem),transparent)] px-3 pt-10 pb-3 sm:px-4 sm:pb-3.5 ${isMoving ? "[view-transition-name:card-words]" : ""}`}
      >
        <h3 className="text-[0.9375rem] leading-snug font-bold sm:text-base">
          {/* Its click area covers the whole card. The card shows the focus outline for it. */}
          <RestaurantLink restaurantId={id} onOpen={markOpened} className="outline-none after:absolute after:inset-0 after:z-10">
            <span
              ref={nameRef}
              className={`block w-fit ${isNameMoving ? "[view-transition-name:restaurant-title]" : ""}`}
            >
              {name}
            </span>
          </RestaurantLink>
        </h3>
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
        {matchingDish && (
          <p className="font-semibold tabular-nums">
            {matchingDish.name}, {formatPeso(matchingDish.price)}
          </p>
        )}
        <div className="grid grid-rows-[0fr] opacity-0 transition-[grid-template-rows,opacity] duration-300 ease-[cubic-bezier(0.32,0.72,0,1)] group-hover:grid-rows-[1fr] group-hover:opacity-100 group-has-focus-visible:grid-rows-[1fr] group-has-focus-visible:opacity-100">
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
      {/* Fits in the space above the words, so the two never touch. */}
      <p className={`absolute top-2 right-2 flex ${isMoving ? "[view-transition-name:card-badge]" : ""}`}>
        <ClaimBadge isClaimed={isClaimed} isOnCard />
      </p>
    </article>
  );
}
