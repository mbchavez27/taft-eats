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
    <main className="page-container pt-6 pb-12">
      <h1 className="font-heading text-xl leading-snug font-semibold text-ink md:text-2xl">
        Where to eat
      </h1>
      <RestaurantFeed restaurants={sampleRestaurants} />
    </main>
  );
}
