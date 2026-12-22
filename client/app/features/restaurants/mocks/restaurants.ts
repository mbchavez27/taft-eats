import type { Restaurant } from "../domain/restaurant.domain";

/** Made-up places for designing the feed. Replace with API data once the backend exists. */
export const sampleRestaurants: readonly Restaurant[] = [
  {
    id: "kanto-kusina",
    name: "Kanto Kusina",
    cuisine: "Filipino",
    price: { min: 60, max: 120 },
    walkMinutes: 3,
    isOpen: true,
    rating: { average: 4.6, reviewCount: 128 },
  },
  {
    id: "seoul-bowl",
    name: "Seoul Bowl",
    cuisine: "Korean",
    price: { min: 149, max: 280 },
    walkMinutes: 5,
    isOpen: true,
    rating: { average: 4.3, reviewCount: 86 },
  },
  {
    id: "aling-berta",
    name: "Aling Berta's Original Home-Style Silogan and Pares House",
    cuisine: "Filipino",
    price: { min: 75, max: 150 },
    walkMinutes: 7,
    isOpen: true,
    rating: { average: 4.8, reviewCount: 214 },
  },
  {
    id: "umi-corner",
    name: "Umi Corner",
    cuisine: "Japanese",
    price: { min: 180, max: 350 },
    walkMinutes: 4,
    isOpen: false,
    rating: { average: 4.1, reviewCount: 52 },
  },
  {
    id: "dimsum-dash",
    name: "Dimsum Dash",
    cuisine: "Chinese",
    price: { min: 99, max: 99 },
    walkMinutes: 2,
    isOpen: true,
  },
  {
    id: "burger-block",
    name: "Burger Block",
    cuisine: "Burgers",
    price: { min: 120, max: 220 },
    walkMinutes: 6,
    isOpen: true,
    rating: { average: 3.9, reviewCount: 41 },
  },
];
