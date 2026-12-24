import type { ReactNode } from "react";
import { bannerPhotos, describeHours, formatPriceRange, type Restaurant } from "../domain/restaurant.domain";
import { usePhotoSwipe } from "../hooks/use-photo-swipe";
import ClaimBadge from "./ClaimBadge";
import PageArrows from "./PageArrows";
import PhotoStrip from "./PhotoStrip";

type Props = { restaurant: Restaurant; backLink: ReactNode };

/** Up to 3 photos from edge to edge, with the name and quick facts on top. */
export default function RestaurantHero({ restaurant, backLink }: Props) {
  const { name, cuisine, price, rating, walkMinutes, tags, isOpen, isClaimed } = restaurant;
  const photos = bannerPhotos(restaurant);
  const swipe = usePhotoSwipe();

  return (
    <div className="relative isolate flex min-h-[50svh] flex-col text-surface lg:min-h-[56svh]">
      {/* Swipes go through the words to the photos behind them. Only the buttons catch them. */}
      <div className="pointer-events-none flex grow flex-col justify-between gap-y-16 pt-3 pb-8 md:pt-5 md:pb-12">
        <div className="page-container">
          <div className="flex flex-wrap items-start justify-between gap-x-4 gap-y-2 *:pointer-events-auto [view-transition-name:restaurant-back]">
            {backLink}
            {/* As far past the text edge as Back is on the other side. Phones have no room for both on one line. */}
            <div className="-mr-3 ml-auto flex flex-col-reverse items-end gap-x-3 gap-y-2 sm:flex-row sm:items-center">
              <ClaimBadge isClaimed={isClaimed} />
              {photos.length > 1 && (
                <PageArrows of="photo" page={swipe.page} pageCount={photos.length} onChange={swipe.goTo} isOnPhoto />
              )}
            </div>
          </div>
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
      {/* The photo showing grows out of the card, so the two share a name. The shade for the words is
          part of it, so it grows along. Last, so Back comes first for keyboards. */}
      <div className="absolute inset-0 -z-10 bg-line [view-transition-name:restaurant-photo]">
        <PhotoStrip of={name} photos={photos} swipe={swipe} />
      </div>
    </div>
  );
}
