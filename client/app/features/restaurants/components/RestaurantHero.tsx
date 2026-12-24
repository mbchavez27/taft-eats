import type { ReactNode } from "react";
import { describeHours, formatPriceRange, type Restaurant } from "../domain/restaurant.domain";
import PlacePhoto from "./PlacePhoto";

type Props = { restaurant: Restaurant; backLink: ReactNode };

/** The photo from edge to edge, with the name and quick facts on top. */
export default function RestaurantHero({ restaurant, backLink }: Props) {
  const { name, cuisine, price, rating, walkMinutes, tags, isOpen, photo } = restaurant;

  return (
    <div className="relative isolate flex min-h-[50svh] flex-col text-surface lg:min-h-[56svh]">
      {/* It grows out of the card, so the two share a name. The darker shade for the words is part of
          it, so it grows along. */}
      <div aria-hidden="true" className="absolute inset-0 -z-10 bg-line [view-transition-name:restaurant-photo]">
        <PlacePhoto photo={photo} sizes="100vw" isUrgent />
        <div className="relative size-full bg-[linear-gradient(to_top,rgb(0_0_0/0.65),rgb(0_0_0/0.35)_60%,transparent),linear-gradient(rgb(0_0_0/0.4),rgb(0_0_0/0.4))]" />
      </div>
      <div className="flex grow flex-col justify-between gap-y-16 pt-3 pb-8 md:pt-5 md:pb-12">
        <div className="page-container">
          <div className="w-fit [view-transition-name:restaurant-back]">{backLink}</div>
        </div>
        <div className="page-container tabular-nums">
          <h1 className="w-fit max-w-5xl text-3xl leading-[1.1] font-bold tracking-tighter wrap-break-word sm:text-4xl sm:leading-[1.1] md:text-5xl md:leading-[1.1] lg:text-6xl lg:leading-[1.05] [view-transition-name:restaurant-title]">
            {name}
          </h1>
          <div className="[view-transition-name:restaurant-facts]">
            <p className="pt-3 md:pt-5 md:text-lg">
              {rating ? (
                <span className="font-semibold">
                  <span aria-hidden="true">★ </span>
                  <span className="sr-only">Rated </span>
                  {rating.average.toFixed(1)}
                </span>
              ) : (
                "No reviews yet"
              )}{" "}
              · {formatPriceRange(price)} · {cuisine}
            </p>
            <p className="mt-1 md:text-lg">
              <span className={isOpen ? "" : "font-semibold"}>{describeHours(restaurant)}</span> · {walkMinutes} min walk
            </p>
            {tags.length > 0 && (
              <ul className="mt-4 flex flex-wrap gap-2 text-sm font-medium">
                {tags.map((tag) => (
                  <li key={tag} className="rounded-sm bg-black/50 px-2.5 py-1">
                    {tag}
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
