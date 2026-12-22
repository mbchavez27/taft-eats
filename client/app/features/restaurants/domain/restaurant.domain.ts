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
  /** The building it is inside, when it is in a known one. */
  landmarkId?: string;
  isOpen: boolean;
  /** 24-hour time, such as "21:00". */
  closesAt: string;
  /** Short facts such as "Aircon", most useful first. */
  tags: readonly string[];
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

/** "21:00" becomes "9 PM", and "20:30" becomes "8:30 PM". */
export function formatClosingTime(time: string): string {
  const [hour = 0, minute = 0] = time.split(":").map(Number);
  const minutes = minute === 0 ? "" : `:${String(minute).padStart(2, "0")}`;
  return `${hour % 12 || 12}${minutes} ${hour < 12 ? "AM" : "PM"}`;
}

export function describeHours({ isOpen, closesAt }: Pick<Restaurant, "isOpen" | "closesAt">): string {
  return isOpen ? `Open until ${formatClosingTime(closesAt)}` : "Closed";
}

export function summarizeFeed(restaurants: readonly Restaurant[]): FeedSummary | undefined {
  if (restaurants.length === 0) return undefined;
  return {
    count: restaurants.length,
    lowestPrice: Math.min(...restaurants.map((restaurant) => restaurant.price.min)),
  };
}
