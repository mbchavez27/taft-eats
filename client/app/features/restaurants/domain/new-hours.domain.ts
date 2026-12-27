import type { DayHours, WeekHours } from "./hours.domain";

/** What someone filled in, before any checks. */
export type HoursFields = Readonly<{
  /** Every open day has the same times, which are `opens` and `closes`. Otherwise each day has its own. */
  isSame: boolean;
  opens: string;
  closes: string;
  /** From Monday to Sunday. */
  days: readonly Readonly<{ isOpen: boolean; opens: string; closes: string }>[];
}>;

type TimeMistakes = Readonly<{ opens?: string; closes?: string }>;

/** What to fix, in words. */
export type HoursMistakes = TimeMistakes & Readonly<{ days?: string; /** From Monday to Sunday. */ byDay?: readonly (TimeMistakes | undefined)[] }>;

export type HoursResult = Readonly<{ ok: true; hours: WeekHours }> | Readonly<{ ok: false; mistakes: HoursMistakes }>;

export function readHours({ isSame, opens, closes, days }: HoursFields): HoursResult {
  const daysMistake = days.some(({ isOpen }) => isOpen) ? undefined : "Choose at least one day.";
  const sameMistakes = isSame ? findTimeMistakes({ opens, closes }) : undefined;
  const byDay = isSame ? [] : days.map((day) => (day.isOpen ? findTimeMistakes(day) : undefined));
  const hasWrongDay = byDay.some((mistakes) => mistakes);
  if (daysMistake || sameMistakes || hasWrongDay) {
    return { ok: false, mistakes: { ...(daysMistake && { days: daysMistake }), ...sameMistakes, ...(hasWrongDay && { byDay }) } };
  }
  return {
    ok: true,
    hours: days.map((day) => {
      if (!day.isOpen) return null;
      return isSame ? { opens, closes } : { opens: day.opens, closes: day.closes };
    }),
  };
}

function findTimeMistakes({ opens, closes }: DayHours): TimeMistakes | undefined {
  if (isTime(opens) && isTime(closes)) return undefined;
  return { ...(!isTime(opens) && { opens: "Enter when it opens." }), ...(!isTime(closes) && { closes: "Enter when it closes." }) };
}

function isTime(text: string): boolean {
  return /^([01]\d|2[0-3]):[0-5]\d$/.test(text);
}
