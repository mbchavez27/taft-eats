import { describe, expect, it } from "vitest";
import samples from "../../../../../server/seed/sample.json";
import { numberFromName } from "~/lib/number-from-name";

describe("numberFromName", () => {
  it("is always the same for the same name", () => expect(numberFromName("Ana R.")).toBe(numberFromName("Ana R.")));

  it("is a whole number, also for an empty name or other letters", () => {
    for (const name of ["", "Ñino", "李"]) expect(Number.isSafeInteger(numberFromName(name)) && numberFromName(name) >= 0, name).toBe(true);
  });

  it("spreads the sample names over the 12 foods and both colors", () => {
    const names = [...new Set([...samples.names, ...samples.reviews.map(({ author }) => author)])];
    const uses = Array.from({ length: 12 }, (_, food) => names.filter((name) => numberFromName(name) % 12 === food).length);
    const greens = names.filter((name) => Math.floor(numberFromName(name) / 12) % 2 === 0).length;

    expect(Math.min(...uses)).toBeGreaterThan(0);
    expect(Math.max(...uses)).toBeLessThan(names.length / 4);
    expect(greens / names.length).toBeGreaterThan(0.3);
    expect(greens / names.length).toBeLessThan(0.7);
  });
});
