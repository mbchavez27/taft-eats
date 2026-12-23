import { data, isRouteErrorResponse, Link } from "react-router";
import {
  findRestaurant,
  RestaurantPage,
  sampleLandmarks,
  sampleRestaurants,
  sampleReviews,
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

export default function Restaurant({ loaderData }: Route.ComponentProps) {
  return (
    <main>
      <RestaurantPage restaurant={loaderData.restaurant} reviews={sampleReviews} landmarks={sampleLandmarks} />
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
        className="mt-2 inline-flex h-11 items-center rounded-md font-medium text-primary underline underline-offset-4 active:opacity-70"
      >
        See all restaurants
      </Link>
    </main>
  );
}
