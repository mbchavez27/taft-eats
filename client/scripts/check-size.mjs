import { readdirSync, readFileSync } from "node:fs";
import { gzipSync } from "node:zlib";

/**
 * Keeps the site light on mobile data. Run it after a build. Sizes are compressed, the way phones
 * download them. Raise a limit only for something visitors are happy to wait for.
 */
const folder = new URL("../build/client/assets/", import.meta.url);
const limits = [
  // Has the made-up places, menus and reviews in it. Lower it once those come from the backend.
  { name: "Code of every page", limitKb: 182, counts: (file) => /\.m?js$/.test(file) && !/^(maplibre-gl|streets|AddRestaurantDialog|PinMap)/.test(file) },
  { name: "Styles", limitKb: 27, counts: (file) => file.endsWith(".css") },
  { name: "Form to add a restaurant, only when it opens", limitKb: 9, counts: (file) => /^(AddRestaurantDialog|PinMap).*js$/.test(file) },
  { name: "Map, only when one shows", limitKb: 460, counts: (file) => /^maplibre-gl.*js$/.test(file) },
  { name: "Streets, only when someone asks for the way", limitKb: 110, counts: (file) => /^streets-near.*js$/.test(file) },
  { name: "More streets, only for someone farther away", limitKb: 260, counts: (file) => /^streets-far.*js$/.test(file) },
];

const files = readdirSync(folder);
let isTooHeavy = false;

for (const { name, limitKb, counts } of limits) {
  const matches = files.filter(counts);
  // A limit that counts nothing would pass forever.
  if (matches.length === 0) throw new Error(`Found no files for "${name}" in ${folder.pathname}`);
  const kb = matches.reduce((sum, file) => sum + gzipSync(readFileSync(new URL(file, folder))).length, 0) / 1024;
  const isOver = kb > limitKb;
  isTooHeavy ||= isOver;
  console.log(`${isOver ? "TOO HEAVY" : "ok"}  ${name}: ${kb.toFixed(1)} KB of ${limitKb} KB`);
}

process.exitCode = isTooHeavy ? 1 : 0;
