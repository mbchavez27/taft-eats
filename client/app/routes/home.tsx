import { RestaurantFeed, useRestaurants } from "~/features/restaurants";
import type { Route } from "./+types/home";

export function meta() {
  return [
    { title: "Taft Eats" },
    {
      name: "description",
      content: "Find where to eat around Taft, with honest reviews from students.",
    },
  ];
}

export default function Home({ matches }: Route.ComponentProps) {
  const { restaurants: saved, landmarks } = matches[0].loaderData;
  const restaurants = useRestaurants(saved);

  return (
    <main className="page-container pt-8 pb-12">
      <h1 className="text-4xl leading-[1.1] font-bold tracking-tighter text-ink md:text-5xl md:leading-[1.1]">
        Where to eat
      </h1>
      <RestaurantFeed restaurants={restaurants} landmarks={landmarks} />
    </main>
  );
}
