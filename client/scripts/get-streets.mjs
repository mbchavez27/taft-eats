import { existsSync, readFileSync, writeFileSync } from "node:fs";

/**
 * Gets the streets people can walk on around Taft, for showing the way to a restaurant. GitHub
 * runs it every month (`.github/workflows/streets.yml`), or run `npm run streets` by hand. The data is from OpenStreetMap contributors,
 * under the Open Database License, which is why the map always shows the credit line.
 */

/** De La Salle University. */
const center = { lat: 14.5648, lon: 120.9932 };
/** Most people only need the near ones. The far ones have the near ones in them too. */
const sizes = [
  { name: "near", meters: 3000 },
  { name: "far", meters: 5000 },
];
const maxMeters = Math.max(...sizes.map(({ meters }) => meters));
const metersPerDegree = 111_195;
const metersPerDegreeEast = metersPerDegree * Math.cos((center.lat * Math.PI) / 180);
const area = {
  south: round(center.lat - maxMeters / metersPerDegree),
  west: round(center.lon - maxMeters / metersPerDegreeEast),
  north: round(center.lat + maxMeters / metersPerDegree),
  east: round(center.lon + maxMeters / metersPerDegreeEast),
};
const folder = new URL("../app/features/restaurants/data/", import.meta.url);
/** Whole numbers keep the file small. One step is about a meter. */
const stepsPerDegree = 100_000;

const query = `[out:json][timeout:90];
way["highway"]["highway"!~"^(motorway|motorway_link|construction|proposed|raceway|corridor)$"]["foot"!~"^(no|private)$"]
  (${area.south},${area.west},${area.north},${area.east});
out geom qt;`;

const response = await fetch("https://overpass-api.de/api/interpreter", {
  method: "POST",
  headers: { "User-Agent": "street-data-script/1.0" },
  body: new URLSearchParams({ data: query }),
});
if (!response.ok) throw new Error(`OpenStreetMap answered ${response.status} ${response.statusText}`);
const { elements, remark } = await response.json();
// It answers "OK" even when it ran out of time halfway, and only says so here.
if (remark) throw new Error(`OpenStreetMap only sent a part: ${remark}`);

// Someone's driveway is closed, unless the map says that people on foot may pass.
const open = elements.filter(({ tags }) => tags.foot || !/^(no|private)$/.test(tags.access ?? ""));

const files = sizes.map(({ name, meters }) => {
  const streets = biggestNetwork(open.filter(({ geometry }) => geometry.some((point) => isWithin(meters, point))));
  const file = new URL(`streets-${name}.json`, folder);
  const before = existsSync(file) ? JSON.parse(readFileSync(file, "utf8")).ways.length : 0;
  // Cities don't lose this many streets. If one really did, delete the old files first.
  if (streets.length < Math.max(5000, before * 0.9)) {
    throw new Error(`Got ${streets.length} streets for "${name}" instead of about ${before}, so the old files stay`);
  }
  return { file, name, count: streets.length, text: `${JSON.stringify(pack(streets))}\n` };
});
for (const { file, name, count, text } of files) {
  writeFileSync(file, text);
  console.log(`Saved ${count} streets for "${name}"`);
}

/** Every number is the difference from the one before it. Those are small, which halves the download. */
function pack(streets) {
  const positions = new Map();
  const points = [];
  let last = { north: 0, east: 0 };
  const ways = streets.map(({ nodes, geometry }) => {
    let previous = 0;
    return nodes.map((node, index) => {
      if (!positions.has(node)) {
        positions.set(node, positions.size);
        const north = Math.round((geometry[index].lat - area.south) * stepsPerDegree);
        const east = Math.round((geometry[index].lon - area.west) * stepsPerDegree);
        points.push(north - last.north, east - last.east);
        last = { north, east };
      }
      const position = positions.get(node);
      const difference = position - previous;
      previous = position;
      return difference;
    });
  });
  return { south: area.south, west: area.west, points, ways };
}

function round(degrees) {
  return Number(degrees.toFixed(4));
}

function isWithin(meters, { lat, lon }) {
  return Math.hypot((lat - center.lat) * metersPerDegree, (lon - center.lon) * metersPerDegreeEast) <= meters;
}

/** Leaves out paths that lead nowhere, or someone standing next to one could never be shown a way. */
function biggestNetwork(streets) {
  const streetsAt = new Map();
  for (const street of streets) {
    for (const node of street.nodes) {
      if (!streetsAt.has(node)) streetsAt.set(node, []);
      streetsAt.get(node).push(street);
    }
  }
  const seen = new Set();
  let biggest = [];
  for (const first of streets) {
    if (seen.has(first)) continue;
    seen.add(first);
    const network = [first];
    for (const street of network) {
      for (const next of street.nodes.flatMap((node) => streetsAt.get(node))) {
        if (seen.has(next)) continue;
        seen.add(next);
        network.push(next);
      }
    }
    if (network.length > biggest.length) biggest = network;
  }
  return biggest;
}
