import type { Review } from "../domain/review.domain";
import { sampleStudentId } from "./students";
import { sampleRestaurants } from "./restaurants";

type UnsignedReview = Omit<Review, "authorId">;

/** Written for one place each. */
const writtenReviews: readonly UnsignedReview[] = [
  {
    id: "kanto-kusina-1",
    restaurantId: "kanto-kusina",
    author: "Ana R.",
    stars: 5,
    text: "Sulit for ₱85, but the line is long at noon. Go before 11:30.",
    date: "2026-12-08",
  },
  {
    id: "kanto-kusina-2",
    restaurantId: "kanto-kusina",
    author: "Miguel T.",
    stars: 4,
    text: "The adobo tastes like home. Not many seats, so I usually take it out.",
    date: "2026-11-21",
  },
  {
    id: "kanto-kusina-3",
    restaurantId: "kanto-kusina",
    author: "Jess L.",
    stars: 5,
    text: "Cheapest full meal I've found near campus. They're generous with the rice too.",
    date: "2026-11-03",
  },
  {
    id: "seoul-bowl-1",
    restaurantId: "seoul-bowl",
    author: "Carlo D.",
    stars: 5,
    text: "The bulgogi bowl is filling and the aircon is strong. Good place to wait out the rain.",
    date: "2026-12-02",
  },
  {
    id: "seoul-bowl-2",
    restaurantId: "seoul-bowl",
    author: "Bea S.",
    stars: 3,
    text: "Food is good but it took 25 minutes during lunch. Don't come here with a short break.",
    date: "2026-11-15",
  },
  {
    id: "aling-berta-1",
    restaurantId: "aling-berta",
    author: "Paolo M.",
    stars: 5,
    text: "Best pares around Taft. Ask for extra broth, it's free.",
    date: "2026-12-10",
  },
  {
    id: "aling-berta-2",
    restaurantId: "aling-berta",
    author: "Kim V.",
    stars: 5,
    text: "One order of Everything silog fed me until dinner.",
    date: "2026-11-28",
  },
  {
    id: "aling-berta-3",
    restaurantId: "aling-berta",
    author: "Rina C.",
    stars: 4,
    text: "Great food, just a bit hot inside in the afternoon.",
    date: "2026-10-30",
  },
  {
    id: "umi-corner-1",
    restaurantId: "umi-corner",
    author: "Drew A.",
    stars: 4,
    text: "Fresh salmon for the price. Quiet enough to talk or read.",
    date: "2026-11-19",
  },
  {
    id: "umi-corner-2",
    restaurantId: "umi-corner",
    author: "Nico P.",
    stars: 4,
    text: "A treat, not an everyday lunch. The katsudon is the best value.",
    date: "2026-10-22",
  },
  {
    id: "burger-block-1",
    restaurantId: "burger-block",
    author: "Sam G.",
    stars: 4,
    text: "The smash burger is really juicy. Skip the fries, they were cold.",
    date: "2026-11-30",
  },
  {
    id: "burger-block-2",
    restaurantId: "burger-block",
    author: "Tina O.",
    stars: 3,
    text: "Okay lang. The burger was good but smaller than in the picture.",
    date: "2026-11-08",
  },
  {
    id: "siopao-stop-1",
    restaurantId: "siopao-stop",
    author: "Leo F.",
    stars: 5,
    text: "One minute from the gate and perfect between classes.",
    date: "2026-12-05",
  },
  {
    id: "siopao-stop-2",
    restaurantId: "siopao-stop",
    author: "Mika B.",
    stars: 4,
    text: "Get the jumbo with salted egg. The regular one is a bit small.",
    date: "2026-11-12",
  },
  {
    id: "tita-nena-1",
    restaurantId: "tita-nena",
    author: "Josh E.",
    stars: 5,
    text: "The sisig arrives still sizzling, and Tita gives extra gravy if you ask nicely.",
    date: "2026-12-01",
  },
  {
    id: "tita-nena-2",
    restaurantId: "tita-nena",
    author: "Aly N.",
    stars: 4,
    text: "Good portions. Your clothes will smell like sisig after.",
    date: "2026-11-17",
  },
  {
    id: "slurp-society-1",
    restaurantId: "slurp-society",
    author: "Ella Q.",
    stars: 5,
    text: "The broth is rich without being too salty. Worth the 8 minute walk.",
    date: "2026-12-09",
  },
  {
    id: "slurp-society-2",
    restaurantId: "slurp-society",
    author: "Marco I.",
    stars: 5,
    text: "Black garlic ramen, every time. Come after 2 PM to avoid the line.",
    date: "2026-11-25",
  },
  {
    id: "slurp-society-3",
    restaurantId: "slurp-society",
    author: "Gab H.",
    stars: 4,
    text: "Pricey for a student, but you leave full.",
    date: "2026-10-28",
  },
  {
    id: "wing-theory-1",
    restaurantId: "wing-theory",
    author: "Rafa J.",
    stars: 5,
    text: "Salted egg wings are the best flavor. The iced tea is really bottomless.",
    date: "2026-12-04",
  },
  {
    id: "wing-theory-2",
    restaurantId: "wing-theory",
    author: "Pat W.",
    stars: 4,
    text: "Great for groups. It gets loud on Friday nights.",
    date: "2026-11-10",
  },
  {
    id: "study-cup-1",
    restaurantId: "study-cup",
    author: "Isa K.",
    stars: 4,
    text: "Plenty of outlets and the Wi-Fi works. Nobody rushes you.",
    date: "2026-12-07",
  },
  {
    id: "study-cup-2",
    restaurantId: "study-cup",
    author: "Theo Y.",
    stars: 3,
    text: "Coffee is fine, but it's hard to get a seat during finals week.",
    date: "2026-11-14",
  },
  {
    id: "noodle-nook-1",
    restaurantId: "noodle-nook",
    author: "Cass D.",
    stars: 5,
    text: "A hidden gem. The curry udon is thick and warm.",
    date: "2026-11-27",
  },
  {
    id: "noodle-nook-2",
    restaurantId: "noodle-nook",
    author: "Vince R.",
    stars: 5,
    text: "Very chewy noodles, and the owner is so kind.",
    date: "2026-11-06",
  },
  {
    id: "noodle-nook-3",
    restaurantId: "noodle-nook",
    author: "Lia M.",
    stars: 5,
    text: "A far walk but never crowded.",
    date: "2026-10-19",
  },
  {
    id: "basil-republic-1",
    restaurantId: "basil-republic",
    author: "Enzo B.",
    stars: 5,
    text: "The krapow is properly spicy. Tell them if you want it mild.",
    date: "2026-12-03",
  },
  {
    id: "basil-republic-2",
    restaurantId: "basil-republic",
    author: "Yanna C.",
    stars: 4,
    text: "Good Thai food at a fair price. I always add a milk tea.",
    date: "2026-11-11",
  },
  {
    id: "crust-theory-1",
    restaurantId: "crust-theory",
    author: "Owen S.",
    stars: 4,
    text: "We split one pizza among three people and it came out to ₱80 each.",
    date: "2026-11-29",
  },
  {
    id: "crust-theory-2",
    restaurantId: "crust-theory",
    author: "Mara L.",
    stars: 4,
    text: "Thin and crispy crust. The pasta is just okay.",
    date: "2026-11-02",
  },
  {
    id: "boba-bureau-1",
    restaurantId: "boba-bureau",
    author: "Trish A.",
    stars: 5,
    text: "Brown sugar boba with 50% sugar is just right.",
    date: "2026-12-11",
  },
  {
    id: "boba-bureau-2",
    restaurantId: "boba-bureau",
    author: "Jico N.",
    stars: 4,
    text: "The pearls are always fresh. The line moves fast.",
    date: "2026-11-20",
  },
  {
    id: "wrap-star-1",
    restaurantId: "wrap-star",
    author: "Dani G.",
    stars: 5,
    text: "The jumbo shawarma is a full meal for under ₱100.",
    date: "2026-12-06",
  },
  {
    id: "wrap-star-2",
    restaurantId: "wrap-star",
    author: "Ben T.",
    stars: 4,
    text: "Lots of garlic sauce, just how I like it. Mostly standing room.",
    date: "2026-11-16",
  },
  {
    id: "casa-burrito-1",
    restaurantId: "casa-burrito",
    author: "Kyla P.",
    stars: 4,
    text: "A huge burrito. I had half for lunch and half for dinner.",
    date: "2026-11-23",
  },
  {
    id: "casa-burrito-2",
    restaurantId: "casa-burrito",
    author: "Aldrin F.",
    stars: 4,
    text: "Tasty carnitas. The nachos need more cheese.",
    date: "2026-10-31",
  },
  {
    id: "waffle-ward-1",
    restaurantId: "waffle-ward",
    author: "Sofia E.",
    stars: 5,
    text: "The ube cheese waffle is a must. Share it, because it's big.",
    date: "2026-12-08",
  },
  {
    id: "waffle-ward-2",
    restaurantId: "waffle-ward",
    author: "Ken V.",
    stars: 4,
    text: "Crispy outside and soft inside. A bit sweet for me.",
    date: "2026-11-18",
  },
  {
    id: "curry-club-1",
    restaurantId: "curry-club",
    author: "Nadia H.",
    stars: 5,
    text: "The butter chicken with garlic naan is my reward after exams.",
    date: "2026-11-26",
  },
  {
    id: "curry-club-2",
    restaurantId: "curry-club",
    author: "Luis O.",
    stars: 4,
    text: "Good vegetarian choices. Vindaloo is very hot, you've been warned.",
    date: "2026-11-09",
  },
  {
    id: "leaf-logic-1",
    restaurantId: "leaf-logic",
    author: "Camille J.",
    stars: 4,
    text: "Finally something with vegetables. The mango salad is fresh.",
    date: "2026-11-22",
  },
  {
    id: "leaf-logic-2",
    restaurantId: "leaf-logic",
    author: "Ivan Q.",
    stars: 4,
    text: "Healthy and filling, but a bit expensive for every day.",
    date: "2026-10-25",
  },
];

/** Fits any place, by number of stars. */
const sentences: Readonly<Record<number, readonly string[]>> = {
  5: [
    "My go-to between classes. I've never had a bad meal here.",
    "Fast, filling and worth every peso.",
    "The staff remember my order now. That says how often I come here.",
    "Took my block here after finals and everyone wants to go back.",
    "Servings are bigger than they look in the photos.",
    "Tastes just as good for takeout. Still warm when I got to my dorm.",
    "I didn't expect much, and now I'm here twice a week.",
    "Clean tables, quick service and really good food.",
    "Good for the price, even at the end of the month.",
    "Easy to find a seat before 11 and after 2. The food is great any time.",
    "My parents tried it when they visited and asked for the address.",
  ],
  4: [
    "Really good, but it gets crowded at lunch.",
    "Solid food. I just wish they opened earlier.",
    "Tasty and filling. The wait was around 15 minutes.",
    "Good value. A bit noisy if you want to study.",
    "Would come back. Bring cash in case the payment app is down.",
    "I liked what I ordered, though the drinks are a little sweet for me.",
    "Friendly staff and good food. There are only a few tables.",
  ],
  3: [
    "Okay when you're in a hurry, but nothing special.",
    "The food is good, the wait is not.",
    "Good on some days, a bit salty on others.",
    "Fair price. The serving was smaller than last time.",
    "Fine for a quick bite. It gets warm inside at noon.",
  ],
  2: [
    "They forgot part of my order, and it took a while to fix.",
    "It was cold when it got to my table.",
    "Too crowded, and the tables weren't cleaned in between.",
  ],
  1: [
    "Waited 40 minutes and had to leave for class without eating.",
    "They got my order wrong twice.",
  ],
};

const authors = [
  "Aira P.", "Benjo C.", "Clarisse Y.", "Dan M.", "Ella F.", "Franco V.", "Gia S.", "Harvey L.", "Isay R.", "Jomar T.",
  "Kyla B.", "Lance D.", "Mika O.", "Nico A.", "Pau G.", "Rina E.", "Sam Q.", "Tricia N.", "Vince H.", "Yana K.",
];

const dayMs = 24 * 60 * 60 * 1000;

/** Older reviews that bring a place up to the numbers in its rating. */
function fillerReviews({ id, rating }: (typeof sampleRestaurants)[number]): readonly UnsignedReview[] {
  if (!rating) return [];
  const written = writtenReviews.filter((review) => review.restaurantId === id);
  const oldest = Math.min(...written.map((review) => Date.parse(review.date)));
  const missing = rating.starCounts.flatMap((count, index) => {
    const stars = 5 - index;
    const texts = sentences[stars] ?? [];
    const missingCount = count - written.filter((review) => review.stars === stars).length;
    return Array.from({ length: missingCount }, (_, place) => ({ stars, text: texts[place % texts.length] ?? "" }));
  });
  return missing.map(({ stars, text }, index) => ({
    id: `${id}-more-${index + 1}`,
    restaurantId: id,
    author: authors[(index * 7) % authors.length] ?? "",
    stars,
    text,
    // Jumps around, so the numbers of stars get mixed.
    date: new Date(oldest - (((index * 37) % missing.length) + 1) * 2 * dayMs).toISOString().slice(0, 10),
  }));
}

/** Made-up reviews by made-up students. Replace with API data once the backend exists. */
export const sampleReviews: readonly Review[] = [...writtenReviews, ...sampleRestaurants.flatMap(fillerReviews)].map((review) => ({
  ...review,
  authorId: sampleStudentId(review.author),
}));
