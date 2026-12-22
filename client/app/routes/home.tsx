import { RestaurantFeed, sampleLandmarks, sampleRestaurants } from "~/features/restaurants";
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
    <main className="page-container pt-8 pb-12">
      <h1 className="text-4xl leading-[1.1] font-bold tracking-tighter text-ink md:text-5xl md:leading-[1.1]">
        Where to eat
      </h1>
      <RestaurantFeed restaurants={sampleRestaurants} landmarks={sampleLandmarks} />
    </main>
  );
}
