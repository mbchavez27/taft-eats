export type PriceRange = Readonly<{ min: number; max: number }>;

export type Location = Readonly<{ latitude: number; longitude: number }>;

export type MenuItem = Readonly<{
  name: string;
  price: number;
  /** Only when the name doesn't explain the food. */
  description?: string;
}>;

/** Food of one kind, such as "Rice meals". */
export type MenuGroup = Readonly<{ name: string; items: readonly MenuItem[] }>;

/** How many reviews gave 5, 4, 3, 2 and 1 stars, in that order. */
export type StarCounts = readonly [number, number, number, number, number];

/** Addresses of the same photo, 640, 1280 and 2560 pixels wide. */
export type Photo = Readonly<{ small: string; medium: string; large: string }>;

export type Restaurant = Readonly<{
  id: string;
  name: string;
  cuisine: string;
  /** Typical spend per person, in pesos. */
  price: PriceRange;
  walkMinutes: number;
  location: Location;
  /** The street and the area. Absent until someone adds it. */
  address?: string;
  /** What a map can't tell, such as the floor, the stall or what it is next to. */
  whereToLook?: string;
  /** The building it is inside, when it is in a known one. */
  landmarkId?: string;
  isOpen: boolean;
  /** 24-hour time, such as "21:00". */
  closesAt: string;
  /** Whether the owner looks after this page. Until then, anyone can add to the menu. */
  isClaimed: boolean;
  /** Short facts such as "Aircon", most useful first. */
  tags: readonly string[];
  /** Absent until the first review. */
  rating?: Readonly<{ average: number; reviewCount: number; starCounts: StarCounts }>;
  /** Absent until someone adds it. */
  menu?: readonly MenuGroup[];
  /** Pictures of the printed menu or the board. Every place has at least one. */
  menuPhotos: readonly [Photo, ...Photo[]];
  /** The first one is the cover, which cards show. Absent until someone adds them. */
  photos?: readonly Photo[];
}>;

/** More would make people swipe instead of read. */
export const maxBannerPhotos = 3;

export function bannerPhotos({ photos = [] }: Pick<Restaurant, "photos">): readonly Photo[] {
  return photos.slice(0, maxBannerPhotos);
}

export const maxMenuPhotos = 10;

export function shownMenuPhotos({ menuPhotos }: Pick<Restaurant, "menuPhotos">): readonly Photo[] {
  return menuPhotos.slice(0, maxMenuPhotos);
}

export type FeedSummary = Readonly<{ count: number; lowestPrice: number }>;

const pesoAmount = new Intl.NumberFormat("en-PH");

export function formatPeso(amount: number): string {
  return `₱${pesoAmount.format(amount)}`;
}

export function formatPriceRange({ min, max }: PriceRange): string {
  return min === max ? formatPeso(min) : `${formatPeso(min)}–${pesoAmount.format(max)}`;
}

/** "21:00" becomes "9 PM", and "20:30" becomes "8:30 PM". */
export function formatClosingTime(time: string): string {
  const [hour = 0, minute = 0] = time.split(":").map(Number);
  const minutes = minute === 0 ? "" : `:${String(minute).padStart(2, "0")}`;
  return `${hour % 12 || 12}${minutes} ${hour < 12 ? "AM" : "PM"}`;
}

export function describeHours({ isOpen, closesAt }: Pick<Restaurant, "isOpen" | "closesAt">): string {
  return isOpen ? `Open until ${formatClosingTime(closesAt)}` : "Closed";
}

/** "1 place", "20 places" or "No places match". */
export function describeMatches(count: number): string {
  if (count === 0) return "No places match";
  return `${count} ${count === 1 ? "place" : "places"}`;
}

export function summarizeFeed(restaurants: readonly Restaurant[]): FeedSummary | undefined {
  if (restaurants.length === 0) return undefined;
  return {
    count: restaurants.length,
    lowestPrice: Math.min(...restaurants.map((restaurant) => restaurant.price.min)),
  };
}
