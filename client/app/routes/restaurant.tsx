import { LuArrowRight } from "react-icons/lu";
import { isRouteErrorResponse, Link } from "react-router";
import { arrowIconStyle, solidButtonStyle, tallSandButtonStyle } from "~/components/shared/button-style";
import TryAgainButton from "~/components/shared/TryAgainButton";
import { findAddedRestaurant, RestaurantPage, useRestaurant, useRestaurants, type Review, type SavedRestaurant } from "~/features/restaurants";
import { readFromApi } from "~/lib/api.server";
import { keepTrying } from "~/lib/connection";
import type { Route } from "./+types/restaurant";

/** Read by the root layout: the page covers the photo at the sides. */
export const handle = { isFullWidth: true };

export function meta({ loaderData }: Route.MetaArgs) {
  if (!loaderData) return [{ title: "Not found | Taft Eats" }];
  const { name, cuisine } = loaderData.restaurant;
  return [
    { title: `${name} | Taft Eats` },
    { name: "description", content: `Menu, prices and student reviews of ${name}, ${cuisine} food around Taft.` },
  ];
}

export async function loader({ params }: Route.LoaderArgs) {
  const address = `/restaurants/${encodeURIComponent(params.restaurantId)}` as const;
  const [restaurant, reviews] = await Promise.all([
    readFromApi<SavedRestaurant>(address),
    readFromApi<readonly Review[]>(`${address}/reviews`),
  ]);
  return { restaurant, reviews };
}

/** Places added since the page was loaded are only in this browser tab. Remove once the backend saves them. */
export async function clientLoader({ params, request, serverLoader }: Route.ClientLoaderArgs) {
  const added = findAddedRestaurant(params.restaurantId);
  return added ? { restaurant: added, reviews: [] } : keepTrying(() => serverLoader(), request.signal);
}

export default function Restaurant({ loaderData, matches }: Route.ComponentProps) {
  const { restaurants: saved, landmarks } = matches[0].loaderData;
  const restaurants = useRestaurants(saved);
  const restaurant = useRestaurant(loaderData.restaurant);

  return (
    <main>
      {/* The key starts over when one place leads to another. */}
      <RestaurantPage
        key={restaurant.id}
        restaurant={restaurant}
        reviews={loaderData.reviews}
        landmarks={landmarks}
        restaurants={restaurants}
      />
    </main>
  );
}

export function ErrorBoundary({ error }: Route.ErrorBoundaryProps) {
  const isMissing = isRouteErrorResponse(error) && error.status === 404;

  return (
    <main className="page-container pt-8 pb-12">
      <h1 className="text-[1.75rem] leading-tight font-bold tracking-tight md:text-[2rem]">
        {isMissing ? "We couldn't find this place" : "This page couldn't load"}
      </h1>
      <p className="mt-2 text-ink-soft">
        {isMissing ? "It may have closed, or the link may be wrong." : "Check your connection and try again."}
      </p>
      <div className="mt-5 flex flex-wrap gap-3">
        {!isMissing && <TryAgainButton />}
        <Link to="/" className={isMissing ? solidButtonStyle : tallSandButtonStyle}>
          See all restaurants
          <LuArrowRight aria-hidden="true" className={arrowIconStyle} />
        </Link>
      </div>
    </main>
  );
}
