import { numberFromName } from "~/lib/number-from-name";

const schools = ["DLSU", "Benilde", "St. Scholastica's", undefined];
const bios = ["Always looking for a good silog", "Will walk 15 minutes for good noodles", undefined, "Budget meals only until the next allowance"];

/** "Ana R." gets "ana-r". Fine for made-up people, whose names are all different. */
export function sampleStudentId(name: string): string {
  return name.toLowerCase().replace(/[^a-z]+/g, "-").replace(/-$/, "");
}

/** Made-up details, always the same for the same name. Replace with API data once the backend exists. */
export function sampleStudentDetails(name: string): Readonly<{ school?: string; bio?: string }> {
  const number = numberFromName(name);
  return { school: schools[number % schools.length], bio: bios[Math.floor(number / schools.length) % bios.length] };
}
