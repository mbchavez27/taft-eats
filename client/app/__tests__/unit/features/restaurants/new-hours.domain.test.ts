import { describe, expect, it } from "vitest";
import { dayNames, type DayHours } from "~/features/restaurants/domain/hours.domain";
import { readHours, type HoursFields } from "~/features/restaurants/domain/new-hours.domain";

const day: DayHours = { opens: "08:00", closes: "21:00" };
const late: DayHours = { opens: "17:00", closes: "02:00" };

describe("readHours", () => {
  const empty = { isOpen: true, opens: "", closes: "" };
  const same: HoursFields = { isSame: true, ...day, days: dayNames.map((_, index) => ({ ...empty, isOpen: index !== 6 })) };

  it("uses the same times on every open day", () => expect(readHours(same)).toEqual({ ok: true, hours: [day, day, day, day, day, day, null] }));

  it("can have other times on each day", () => {
    const days = same.days.map((other, index) => ({ ...other, ...(index === 5 ? late : day) }));
    expect(readHours({ ...same, isSame: false, days })).toEqual({ ok: true, hours: [day, day, day, day, day, late, null] });
  });

  it("asks for a day and both times", () =>
    expect(readHours({ isSame: true, opens: "", closes: "", days: same.days.map(() => ({ ...empty, isOpen: false })) })).toEqual({
      ok: false,
      mistakes: { days: "Choose at least one day.", opens: "Enter when it opens.", closes: "Enter when it closes." },
    }));

  it.each(["9 PM", "24:00", "21:60"])("doesn't take %j as a time", (closes) => expect(readHours({ ...same, closes })).toEqual({ ok: false, mistakes: { closes: "Enter when it closes." } }));

  it("points at the day that is wrong, and skips closed ones", () => {
    const days = same.days.map((other, index) => (index === 2 || index === 6 ? other : { ...other, ...day }));
    expect(readHours({ ...same, isSame: false, days })).toEqual({
      ok: false,
      mistakes: { byDay: [undefined, undefined, { opens: "Enter when it opens.", closes: "Enter when it closes." }, undefined, undefined, undefined, undefined] },
    });
  });
});
