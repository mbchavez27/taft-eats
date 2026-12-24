import { metersBetween, metersPerDegree } from "./distance.domain";
import type { Location } from "./restaurant.domain";

/** Made by `scripts/get-streets.mjs`. */
export type Streets = Readonly<{
  /** The corner everything is counted from. */
  south: number;
  west: number;
  /** Steps north and east, in turns. Each pair counts from the pair before it, and the first from the corner. */
  points: readonly number[];
  /** The points each street goes through, as places in the list of points. Each counts from the one before it. */
  ways: readonly (readonly number[])[];
}>;

export type Route =
  | Readonly<{ status: "found"; line: readonly Location[]; meters: number }>
  | Readonly<{ status: "tooFar" | "none" }>;

const stepsPerDegree = 100_000;
/** Farther from any street than this is outside the part of the city we have. */
const maxMetersToStreet = 150;
/** This close, streets would only make the way longer. */
const atTheDoorMeters = 30;

/** A place on flat ground, in meters from the corner of the streets. */
type Point = Readonly<{ east: number; north: number }>;
type Ground = Readonly<{ points: readonly Point[]; ways: readonly (readonly number[])[] }>;
/** Where someone steps onto a street, between two of its points. */
type Entry = Readonly<{ point: Point; metersAway: number; from: number; to: number }>;

/** The shortest walk between two places. Worked out right here, so nobody's location is ever sent away. */
export function findRoute(streets: Streets, from: Location, to: Location): Route {
  const direct = metersBetween(from, to);
  if (direct <= atTheDoorMeters) return { status: "found", line: [from, to], meters: direct };

  const metersPerDegreeEast = metersPerDegree * Math.cos((streets.south * Math.PI) / 180);
  const toPoint = ({ latitude, longitude }: Location): Point => ({
    east: (longitude - streets.west) * metersPerDegreeEast,
    north: (latitude - streets.south) * metersPerDegree,
  });
  const toLocation = ({ east, north }: Point): Location => ({
    latitude: streets.south + north / metersPerDegree,
    longitude: streets.west + east / metersPerDegreeEast,
  });

  const ground = { points: pointsOf(streets, metersPerDegreeEast), ways: streets.ways.map(runningTotals) };
  const start = nearestEntry(ground, toPoint(from));
  if (!start || start.metersAway > maxMetersToStreet) return { status: "tooFar" };
  const end = nearestEntry(ground, toPoint(to));
  if (!end || end.metersAway > maxMetersToStreet) return { status: "none" };

  const walk = shortestWalk(ground, start, end);
  if (!walk) return { status: "none" };
  return {
    status: "found",
    line: [from, ...walk.points.map(toLocation), to],
    meters: start.metersAway + walk.meters + end.metersAway,
  };
}

function pointsOf({ points }: Streets, metersPerDegreeEast: number): readonly Point[] {
  const result: Point[] = [];
  let north = 0;
  let east = 0;
  for (let index = 0; index + 1 < points.length; index += 2) {
    north += points[index] ?? 0;
    east += points[index + 1] ?? 0;
    result.push({
      east: (east / stepsPerDegree) * metersPerDegreeEast,
      north: (north / stepsPerDegree) * metersPerDegree,
    });
  }
  return result;
}

function runningTotals(differences: readonly number[]): readonly number[] {
  let total = 0;
  return differences.map((difference) => (total += difference));
}

function nearestEntry(ground: Ground, place: Point): Entry | undefined {
  let nearest: Entry | undefined;
  forEachPiece(ground, (from, to, a, b) => {
    const point = nearestOnPiece(place, a, b);
    const metersAway = metersApart(place, point);
    if (!nearest || metersAway < nearest.metersAway) nearest = { point, metersAway, from, to };
  });
  return nearest;
}

/** Dijkstra's algorithm: walks outward from the start, always from the closest point not done yet. */
function shortestWalk(ground: Ground, start: Entry, end: Entry): { points: readonly Point[]; meters: number } | undefined {
  // Both on the same piece of street: just walk along it.
  if (isSamePiece(start, end)) return { points: [start.point, end.point], meters: metersApart(start.point, end.point) };

  const neighbors: { point: number; meters: number }[][] = ground.points.map(() => []);
  forEachPiece(ground, (from, to, a, b) => {
    const meters = metersApart(a, b);
    neighbors[from]?.push({ point: to, meters });
    neighbors[to]?.push({ point: from, meters });
  });

  const shortest = new Map<number, number>();
  const cameFrom = new Map<number, number>();
  // Points wait in groups by whole meters from the start, so the closest is found without sorting.
  const waiting: number[][] = [];

  function reach(point: number, meters: number, previous?: number) {
    if (meters >= (shortest.get(point) ?? Infinity)) return;
    shortest.set(point, meters);
    if (previous !== undefined) cameFrom.set(point, previous);
    (waiting[Math.floor(meters)] ??= []).push(point);
  }

  for (const point of [start.from, start.to]) reach(point, metersTo(ground, point, start.point));
  // Grows while it runs, and skips over meters where nothing waits.
  for (let meters = 0; meters < waiting.length; meters += 1) {
    for (const point of waiting[meters] ?? []) {
      const soFar = shortest.get(point) ?? Infinity;
      for (const next of neighbors[point] ?? []) reach(next.point, soFar + next.meters, point);
    }
  }

  const [last] = [end.from, end.to]
    .map((point) => ({ point, meters: (shortest.get(point) ?? Infinity) + metersTo(ground, point, end.point) }))
    .sort((a, b) => a.meters - b.meters);
  if (!last || last.meters === Infinity) return undefined;

  const passed: Point[] = [];
  for (let point: number | undefined = last.point; point !== undefined; point = cameFrom.get(point)) {
    const place = ground.points[point];
    if (place) passed.unshift(place);
  }
  return { points: [start.point, ...passed, end.point], meters: last.meters };
}

/** Visits every straight piece of every street. */
function forEachPiece({ points, ways }: Ground, visit: (from: number, to: number, a: Point, b: Point) => void) {
  for (const way of ways) {
    way.forEach((to, index) => {
      const from = way[index - 1];
      if (from === undefined) return;
      const a = points[from];
      const b = points[to];
      if (a && b) visit(from, to, a, b);
    });
  }
}

function nearestOnPiece(place: Point, a: Point, b: Point): Point {
  const east = b.east - a.east;
  const north = b.north - a.north;
  const lengthSquared = east ** 2 + north ** 2;
  if (lengthSquared === 0) return a;
  const share = ((place.east - a.east) * east + (place.north - a.north) * north) / lengthSquared;
  const within = Math.min(1, Math.max(0, share));
  return { east: a.east + within * east, north: a.north + within * north };
}

function isSamePiece(a: Entry, b: Entry): boolean {
  return (a.from === b.from && a.to === b.to) || (a.from === b.to && a.to === b.from);
}

function metersTo({ points }: Ground, point: number, place: Point): number {
  const other = points[point];
  return other ? metersApart(other, place) : Infinity;
}

function metersApart(a: Point, b: Point): number {
  return Math.hypot(a.east - b.east, a.north - b.north);
}
