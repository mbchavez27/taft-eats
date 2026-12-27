/** 24-hour times, such as "08:00" and "21:00". Closing at or before the opening time means the next day. */
export type DayHours = Readonly<{ opens: string; closes: string }>;

/** From Monday to Sunday, with nothing for a day it stays closed. */
export type WeekHours = readonly (DayHours | null)[];

export const dayNames = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"] as const;

const dayMinutes = 24 * 60;
const weekMinutes = 7 * dayMinutes;
/** The Philippines has one time zone and never changes its clocks. */
const manilaOffsetMs = 8 * 60 * 60 * 1000;

type Period = Readonly<{ start: number; length: number }>;

function minutesOf(time: string): number {
  const [hour = 0, minute = 0] = time.split(":").map(Number);
  return hour * 60 + minute;
}

function lengthOf({ opens, closes }: DayHours): number {
  return wrap(minutesOf(closes) - minutesOf(opens), dayMinutes) || dayMinutes;
}

function wrap(minutes: number, around: number): number {
  return ((minutes % around) + around) % around;
}

function shortDay(day: number): string {
  return dayNames[day]?.slice(0, 3) ?? "";
}

/** "21:00" becomes "9 PM", and "20:30" becomes "8:30 PM". */
export function formatTime(time: string): string {
  return formatMinute(minutesOf(time));
}

function formatMinute(minuteOfDay: number): string {
  const hour = Math.floor(minuteOfDay / 60);
  const minute = minuteOfDay % 60;
  const minutes = minute === 0 ? "" : `:${String(minute).padStart(2, "0")}`;
  return `${hour % 12 || 12}${minutes} ${hour < 12 ? "AM" : "PM"}`;
}

export type OpenNow = Readonly<{
  isOpen: boolean;
  /** Such as "Open until 9 PM" or "Closed until Mon 8 AM". */
  hoursText: string;
}>;

/** Whether a place is open at that moment in Manila, and until when. */
export function openAt(week: WeekHours, now: number): OpenNow {
  const manila = new Date(now + manilaOffsetMs);
  const time = wrap(manila.getUTCDay() - 1, 7) * dayMinutes + manila.getUTCHours() * 60 + manila.getUTCMinutes();
  const periods = week.flatMap((day, index): Period[] => (day ? [{ start: index * dayMinutes + minutesOf(day.opens), length: lengthOf(day) }] : []));

  const left = minutesLeft(periods, time);
  if (left >= weekMinutes) return { isOpen: true, hoursText: "Open 24 hours" };
  if (left > 0) return { isOpen: true, hoursText: `Open until ${describeMoment(time, left, dayMinutes)}` };
  if (periods.length === 0) return { isOpen: false, hoursText: "Closed" };
  const wait = Math.min(...periods.map(({ start }) => wrap(start - time, weekMinutes)));
  return { isOpen: false, hoursText: `Closed until ${describeMoment(time, wait, dayMinutes / 2)}` };
}

/** Goes on through the next period when one starts before the last one ends. */
function minutesLeft(periods: readonly Period[], time: number): number {
  let left = 0;
  for (;;) {
    const further = Math.max(left, ...periods.map(({ start, length }) => left + length - wrap(time + left - start, weekMinutes)));
    if (further === left || further >= weekMinutes) return further;
    left = further;
  }
}

/** Names the day only when "9 PM" alone could mean the wrong one. */
function describeMoment(time: number, minutesAhead: number, clearWithin: number): string {
  const moment = wrap(time + minutesAhead, weekMinutes);
  const text = formatMinute(moment % dayMinutes);
  return minutesAhead < clearWithin || Math.floor(time / dayMinutes) === Math.floor((time + minutesAhead) / dayMinutes)
    ? text
    : `${shortDay(Math.floor(moment / dayMinutes))} ${text}`;
}

export type HoursRow = Readonly<{ days: string; times: string }>;

/** The week in as few rows as possible, such as "Mon to Fri" and "8 AM to 9 PM". */
export function describeWeek(week: WeekHours): readonly HoursRow[] {
  const groups: { first: number; last: number; times: string }[] = [];
  week.forEach((day, index) => {
    const times = describeDay(day);
    const previous = groups.at(-1);
    if (previous?.times === times) previous.last = index;
    else groups.push({ first: index, last: index, times });
  });
  return groups.map(({ first, last, times }) => ({ days: describeDays(first, last), times }));
}

function describeDay(day: DayHours | null): string {
  if (!day) return "Closed";
  return lengthOf(day) === dayMinutes ? "24 hours" : `${formatTime(day.opens)} to ${formatTime(day.closes)}`;
}

function describeDays(first: number, last: number): string {
  if (first === 0 && last === 6) return "Every day";
  if (first === last) return shortDay(first);
  return `${shortDay(first)} ${last === first + 1 ? "and" : "to"} ${shortDay(last)}`;
}
