import { RestaurantFeed, sampleRestaurants } from "~/features/restaurants";
import type { Route } from "./+types/home";

export function meta({}: Route.MetaArgs) {
  return [
    { title: "Taft Eats" },
    {
      name: "description",
      content: "Find where to eat around Taft, with honest reviews from students.",
    },
  ];
}

export default function Home() {
  return (
    <main className="page-container pt-8 pb-16">
      <h1 className="font-display text-2xl leading-snug font-semibold text-zinc-900 md:text-3xl">
        Where to eat
      </h1>
      <RestaurantFeed restaurants={sampleRestaurants} />
    </main>
  );
}
