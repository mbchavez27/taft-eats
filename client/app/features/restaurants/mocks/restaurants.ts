import { dayNames, type WeekHours } from "../domain/hours.domain";
import type { Photo, SavedRestaurant } from "../domain/restaurant.domain";
import { sampleMenus } from "./menus";

/** The same times every day, except on the closed ones. Monday is 0. */
function openDaily(opens: string, closes: string, closedDays: readonly number[] = []): WeekHours {
  return dayNames.map((_, day) => (closedDays.includes(day) ? null : { opens, closes }));
}

const places: readonly Omit<SavedRestaurant, "menuPhotos" | "isClaimed">[] = [
  {
    id: "kanto-kusina",
    name: "Kanto Kusina",
    cuisine: "Filipino",
    price: { min: 60, max: 120 },
    walkMinutes: 3,
    location: { latitude: 14.5667, longitude: 120.9924 },
    landmarkId: "agno",
    hours: openDaily("07:00", "21:00", [6]),
    tags: ["Student meals", "Quick service"],
    rating: { average: 4.6, reviewCount: 128, starCounts: [100, 14, 8, 3, 3] },
  },
  {
    id: "seoul-bowl",
    name: "Seoul Bowl",
    cuisine: "Korean",
    price: { min: 149, max: 280 },
    walkMinutes: 5,
    location: { latitude: 14.5683, longitude: 120.9928 },
    landmarkId: "sm-green",
    hours: openDaily("10:00", "22:00"),
    tags: ["Aircon", "Good for groups"],
    rating: { average: 4.3, reviewCount: 86, starCounts: [50, 21, 8, 5, 2] },
  },
  {
    id: "aling-berta",
    name: "Aling Berta's Original Home-Style Silogan and Pares House",
    cuisine: "Filipino",
    price: { min: 75, max: 150 },
    walkMinutes: 7,
    location: { latitude: 14.569, longitude: 120.9898 },
    landmarkId: "agno",
    hours: openDaily("07:00", "20:30", [6]),
    tags: ["Big servings", "Student meals"],
    rating: { average: 4.8, reviewCount: 214, starCounts: [180, 28, 4, 1, 1] },
  },
  {
    id: "umi-corner",
    name: "Umi Corner",
    cuisine: "Japanese",
    price: { min: 180, max: 350 },
    walkMinutes: 4,
    location: { latitude: 14.5625, longitude: 120.995 },
    landmarkId: "one-archers",
    hours: openDaily("11:00", "21:00", [0]),
    tags: ["Aircon", "Quiet"],
    rating: { average: 4.1, reviewCount: 52, starCounts: [25, 14, 7, 5, 1] },
  },
  {
    id: "dimsum-dash",
    name: "Dimsum Dash",
    cuisine: "Chinese",
    price: { min: 99, max: 99 },
    walkMinutes: 2,
    location: { latitude: 14.5655, longitude: 120.9942 },
    landmarkId: "university-mall",
    hours: openDaily("10:00", "19:00"),
    tags: ["Quick service"],
  },
  {
    id: "burger-block",
    name: "Burger Block",
    cuisine: "Burgers",
    price: { min: 120, max: 220 },
    walkMinutes: 6,
    location: { latitude: 14.5612, longitude: 120.9938 },
    landmarkId: "university-mall",
    hours: openDaily("10:00", "23:00"),
    tags: ["Good for groups", "Has Wi-Fi"],
    rating: { average: 3.9, reviewCount: 41, starCounts: [15, 14, 6, 5, 1] },
  },
  {
    id: "siopao-stop",
    name: "Siopao Stop",
    cuisine: "Chinese",
    price: { min: 50, max: 95 },
    walkMinutes: 1,
    location: { latitude: 14.5643, longitude: 120.9939 },
    landmarkId: "university-mall",
    hours: openDaily("06:00", "20:00"),
    tags: ["Quick service", "Takeout"],
    rating: { average: 4.2, reviewCount: 63, starCounts: [32, 18, 8, 4, 1] },
  },
  {
    id: "tita-nena",
    name: "Tita Nena's Sizzlers",
    cuisine: "Filipino",
    price: { min: 85, max: 160 },
    walkMinutes: 5,
    location: { latitude: 14.5672, longitude: 120.9945 },
    landmarkId: "sm-green",
    hours: openDaily("09:00", "21:30"),
    tags: ["Big servings", "Aircon"],
    rating: { average: 4.5, reviewCount: 97, starCounts: [65, 21, 7, 2, 2] },
  },
  {
    id: "slurp-society",
    name: "Slurp Society",
    cuisine: "Japanese",
    price: { min: 199, max: 320 },
    walkMinutes: 8,
    location: { latitude: 14.5698, longitude: 120.9921 },
    hours: openDaily("11:00", "22:00"),
    tags: ["Aircon", "Good for groups"],
    rating: { average: 4.7, reviewCount: 151, starCounts: [120, 22, 6, 2, 1] },
  },
  {
    id: "wing-theory",
    name: "Wing Theory",
    cuisine: "Chicken",
    price: { min: 130, max: 260 },
    walkMinutes: 6,
    location: { latitude: 14.5608, longitude: 120.9952 },
    landmarkId: "egi-taft",
    hours: openDaily("11:00", "00:00"),
    tags: ["Open late", "Good for groups"],
    rating: { average: 4.4, reviewCount: 118, starCounts: [73, 28, 10, 5, 2] },
  },
  {
    id: "study-cup",
    name: "Study Cup",
    cuisine: "Café",
    price: { min: 90, max: 180 },
    walkMinutes: 4,
    location: { latitude: 14.5634, longitude: 120.9927 },
    landmarkId: "one-archers",
    hours: openDaily("07:00", "23:00"),
    tags: ["Has Wi-Fi", "Quiet"],
    rating: { average: 4, reviewCount: 72, starCounts: [30, 22, 11, 8, 1] },
  },
  {
    id: "noodle-nook",
    name: "Noodle Nook",
    cuisine: "Japanese",
    price: { min: 140, max: 210 },
    walkMinutes: 9,
    location: { latitude: 14.5594, longitude: 120.9944 },
    landmarkId: "egi-taft",
    hours: openDaily("17:00", "01:00"),
    tags: ["Student meals"],
    rating: { average: 5, reviewCount: 3, starCounts: [3, 0, 0, 0, 0] },
  },
  {
    id: "basil-republic",
    name: "Basil Republic",
    cuisine: "Thai",
    price: { min: 110, max: 190 },
    walkMinutes: 3,
    location: { latitude: 14.565, longitude: 120.9952 },
    landmarkId: "university-mall",
    hours: openDaily("10:00", "21:00"),
    tags: ["Aircon", "Takeout"],
    rating: { average: 4.4, reviewCount: 58, starCounts: [35, 15, 5, 2, 1] },
  },
  {
    id: "crust-theory",
    name: "Crust Theory",
    cuisine: "Pizza",
    price: { min: 150, max: 320 },
    walkMinutes: 5,
    location: { latitude: 14.5688, longitude: 120.9942 },
    landmarkId: "sm-green",
    hours: openDaily("10:00", "22:00"),
    tags: ["Good for groups", "Aircon"],
    rating: { average: 4.2, reviewCount: 77, starCounts: [41, 19, 10, 5, 2] },
  },
  {
    id: "boba-bureau",
    name: "Boba Bureau",
    cuisine: "Drinks",
    price: { min: 70, max: 150 },
    walkMinutes: 4,
    location: { latitude: 14.5665, longitude: 120.9937 },
    landmarkId: "sm-green",
    hours: openDaily("10:00", "22:30"),
    tags: ["Quick service", "Takeout"],
    rating: { average: 4.5, reviewCount: 132, starCounts: [90, 27, 9, 3, 3] },
  },
  {
    id: "wrap-star",
    name: "Wrap Star",
    cuisine: "Shawarma",
    price: { min: 65, max: 130 },
    walkMinutes: 6,
    location: { latitude: 14.5679, longitude: 120.9908 },
    landmarkId: "agno",
    hours: openDaily("10:00", "00:00"),
    tags: ["Open late", "Takeout"],
    rating: { average: 4.3, reviewCount: 109, starCounts: [62, 28, 11, 6, 2] },
  },
  {
    id: "casa-burrito",
    name: "Casa Burrito",
    cuisine: "Mexican",
    price: { min: 140, max: 240 },
    walkMinutes: 7,
    location: { latitude: 14.5602, longitude: 120.994 },
    landmarkId: "egi-taft",
    hours: openDaily("10:00", "21:30"),
    tags: ["Big servings", "Aircon"],
    rating: { average: 4.1, reviewCount: 36, starCounts: [17, 11, 4, 3, 1] },
  },
  {
    id: "waffle-ward",
    name: "Waffle Ward",
    cuisine: "Desserts",
    price: { min: 80, max: 170 },
    walkMinutes: 3,
    location: { latitude: 14.563, longitude: 120.9939 },
    landmarkId: "one-archers",
    hours: openDaily("08:00", "22:00"),
    tags: ["Has Wi-Fi", "Aircon"],
    rating: { average: 4.6, reviewCount: 84, starCounts: [65, 10, 5, 2, 2] },
  },
  {
    id: "curry-club",
    name: "Curry Club",
    cuisine: "Indian",
    price: { min: 130, max: 250 },
    walkMinutes: 4,
    location: { latitude: 14.5621, longitude: 120.993 },
    landmarkId: "one-archers",
    hours: openDaily("11:00", "21:00", [6]),
    tags: ["Big servings", "Quiet"],
    rating: { average: 4.4, reviewCount: 45, starCounts: [28, 10, 5, 1, 1] },
  },
  {
    id: "leaf-logic",
    name: "Leaf Logic",
    cuisine: "Salads",
    price: { min: 160, max: 280 },
    walkMinutes: 8,
    location: { latitude: 14.5583, longitude: 120.9955 },
    hours: openDaily("08:00", "20:00", [5, 6]),
    tags: ["Takeout", "Quiet"],
    rating: { average: 4.0, reviewCount: 22, starCounts: [8, 8, 4, 2, 0] },
  },
];

/** The same photos for every place, only to see how the app looks with photos. */
const samplePhotos: readonly Photo[] = ["", "-dim-sum", "-dumplings"].map((name) => ({
  small: `/sample-restaurant${name}-640.webp`,
  medium: `/sample-restaurant${name}-1280.webp`,
  large: `/sample-restaurant${name}-2560.webp`,
}));

/** Places with fewer photos than the rest, to see how those look too. */
const photoCounts: Readonly<Record<string, number>> = { "seoul-bowl": 1, "siopao-stop": 2 };

function menuPage(name: string): Photo {
  return {
    small: `/sample-menu-${name}-640.webp`,
    medium: `/sample-menu-${name}-1280.webp`,
    large: `/sample-menu-${name}-2560.webp`,
  };
}

/** The same drawn menu for every place. */
const sampleMenuPhotos: SavedRestaurant["menuPhotos"] = [menuPage("board"), menuPage("paper"), menuPage("green")];

/** Places with the fewest and the most pictures, to see how those look too. */
const menuPhotosOf: Readonly<Record<string, SavedRestaurant["menuPhotos"]>> = {
  "seoul-bowl": [menuPage("board")],
  "siopao-stop": [...sampleMenuPhotos, ...sampleMenuPhotos, ...sampleMenuPhotos, menuPage("board")],
};

/** Places whose owner looks after the page. */
const claimedIds: ReadonlySet<string> = new Set(["kanto-kusina", "umi-corner", "siopao-stop", "study-cup", "basil-republic", "curry-club"]);

type Whereabouts = Pick<SavedRestaurant, "address" | "whereToLook">;

const agno = "Agno St, Malate, Manila";
const taft = "Taft Ave, Malate, Manila";

/** Made up as well. Some have no hint, and one has nothing, to see how those look too. */
const whereabouts: Readonly<Record<string, Whereabouts>> = {
  "kanto-kusina": { address: agno, whereToLook: "Stall 12, beside the main entrance" },
  "seoul-bowl": { address: taft, whereToLook: "2nd floor, across from the escalator" },
  "aling-berta": { address: agno, whereToLook: "At the very back, past the drinks stalls and the long shared tables" },
  "umi-corner": { address: taft, whereToLook: "Ground floor, facing the street" },
  "dimsum-dash": { address: taft, whereToLook: "Food court, 3rd floor" },
  "burger-block": { address: taft, whereToLook: "Ground floor, next to the parking entrance" },
  "siopao-stop": { address: taft },
  "tita-nena": { address: taft, whereToLook: "Basement food court" },
  "slurp-society": { address: "Estrada St, Malate, Manila" },
  "wing-theory": { address: taft, whereToLook: "2nd floor, above the pharmacy" },
  "study-cup": { address: taft, whereToLook: "Ground floor, beside the lobby" },
  "noodle-nook": { address: taft, whereToLook: "Ground floor, at the side street" },
  "basil-republic": { address: taft, whereToLook: "4th floor, near the cinema" },
  "crust-theory": { address: taft, whereToLook: "Ground floor, by the jeepney stop" },
  "boba-bureau": { address: taft, whereToLook: "Kiosk by the entrance" },
  "wrap-star": { address: agno, whereToLook: "Stall 4, near the gate" },
  "casa-burrito": { address: taft, whereToLook: "Ground floor, next to the bank" },
  "waffle-ward": { address: taft, whereToLook: "Kiosk in front of the lobby" },
  "curry-club": { address: taft, whereToLook: "2nd floor, end of the hallway" },
};

/** Made-up places, at made-up spots around DLSU, for designing the feed. Replace with API data once the backend exists. */
export const sampleRestaurants: readonly SavedRestaurant[] = places.map((place) => ({
  ...place,
  ...whereabouts[place.id],
  isClaimed: claimedIds.has(place.id),
  menu: sampleMenus[place.id],
  menuPhotos: menuPhotosOf[place.id] ?? sampleMenuPhotos,
  photos: samplePhotos.slice(0, photoCounts[place.id]),
}));
