import { LuArrowRight } from "react-icons/lu";
import { data, isRouteErrorResponse, Link } from "react-router";
import { arrowIconStyle, solidButtonStyle } from "~/components/shared/button-style";
import {
  findAddedRestaurant,
  findRestaurant,
  RestaurantPage,
  sampleLandmarks,
  sampleRestaurants,
  sampleReviews,
  useRestaurant,
  useRestaurants,
} from "~/features/restaurants";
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

export function loader({ params }: Route.LoaderArgs) {
  const restaurant = findRestaurant(sampleRestaurants, params.restaurantId);
  if (!restaurant) throw data(null, { status: 404 });
  return { restaurant };
}

/** Places added since the page was loaded are only in this browser tab. Remove once the backend saves them. */
export async function clientLoader({ params, serverLoader }: Route.ClientLoaderArgs) {
  const added = findAddedRestaurant(params.restaurantId);
  return added ? { restaurant: added } : serverLoader();
}

export default function Restaurant({ loaderData }: Route.ComponentProps) {
  const restaurants = useRestaurants(sampleRestaurants);
  const restaurant = useRestaurant(loaderData.restaurant);

  return (
    <main>
      {/* The key starts over when one place leads to another. */}
      <RestaurantPage
        key={restaurant.id}
        restaurant={restaurant}
        reviews={sampleReviews}
        landmarks={sampleLandmarks}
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
      <Link
        to="/"
        className={`mt-5 text-[0.9375rem] ${solidButtonStyle}`}
      >
        See all restaurants
        <LuArrowRight aria-hidden="true" className={arrowIconStyle} />
      </Link>
    </main>
  );
}
