export type PriceRange = Readonly<{ min: number; max: number }>;

export type Location = Readonly<{ latitude: number; longitude: number }>;

export type Restaurant = Readonly<{
  id: string;
  name: string;
  cuisine: string;
  /** Typical spend per person, in pesos. */
  price: PriceRange;
  walkMinutes: number;
  location: Location;
  isOpen: boolean;
  /** Absent until the first review. */
  rating?: Readonly<{ average: number; reviewCount: number }>;
}>;

export type FeedSummary = Readonly<{ count: number; lowestPrice: number }>;

const pesoAmount = new Intl.NumberFormat("en-PH");

export function formatPeso(amount: number): string {
  return `₱${pesoAmount.format(amount)}`;
}

export function formatPriceRange({ min, max }: PriceRange): string {
  return min === max ? formatPeso(min) : `${formatPeso(min)}–${pesoAmount.format(max)}`;
}

export function summarizeFeed(restaurants: readonly Restaurant[]): FeedSummary | undefined {
  if (restaurants.length === 0) return undefined;
  return {
    count: restaurants.length,
    lowestPrice: Math.min(...restaurants.map((restaurant) => restaurant.price.min)),
  };
}
