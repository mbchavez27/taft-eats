import { describe, expect, it } from "vitest";
import { dayNames, describeWeek, formatTime, openAt, type DayHours, type WeekHours } from "~/features/restaurants/domain/hours.domain";

const day: DayHours = { opens: "08:00", closes: "21:00" };
const late: DayHours = { opens: "17:00", closes: "02:00" };
const allDay: DayHours = { opens: "00:00", closes: "00:00" };
const every = (hours: DayHours | null): WeekHours => dayNames.map(() => hours);
const weekdays = (hours: DayHours): WeekHours => dayNames.map((_, index) => (index < 5 ? hours : null));

/** December 28, 2026 is a Monday. */
const manila = (date: string, time: string) => Date.parse(`2026-12-${date}T${time}:00+08:00`);

describe("openAt", () => {
  it.each<[string, WeekHours, string, string, boolean, string]>([
    ["during the day", every(day), "28", "12:00", true, "Open until 9 PM"],
    ["the minute it opens", every(day), "28", "08:00", true, "Open until 9 PM"],
    ["the minute it closes", every(day), "28", "21:00", false, "Closed until 8 AM"],
    ["before opening", every(day), "28", "06:30", false, "Closed until 8 AM"],
    ["on Saturday, when it opens again on Monday", weekdays(day), "26", "12:00", false, "Closed until Mon 8 AM"],
    ["on Monday, after opening on Sunday night", every(late), "28", "01:30", true, "Open until 2 AM"],
    ["on Saturday, after opening on Friday night", weekdays(late), "26", "01:30", true, "Open until 2 AM"],
    ["on Monday, when Sunday night was closed", weekdays(late), "28", "01:30", false, "Closed until 5 PM"],
    ["all week", every(allDay), "28", "03:00", true, "Open 24 hours"],
    ["on Monday, when it only closes on weekends", weekdays(allDay), "28", "03:00", true, "Open until Sat 12 AM"],
    ["when it never opens", every(null), "28", "12:00", false, "Closed"],
  ])("%s", (_, week, date, time, isOpen, hoursText) => expect(openAt(week, manila(date, time))).toEqual({ isOpen, hoursText }));
});

describe("describeWeek", () => {
  it("is one row when every day is the same", () => expect(describeWeek(every(day))).toEqual([{ days: "Every day", times: "8 AM to 9 PM" }]));

  it("puts days in a row together", () =>
    expect(describeWeek([day, day, late, allDay, day, null, null])).toEqual([
      { days: "Mon and Tue", times: "8 AM to 9 PM" },
      { days: "Wed", times: "5 PM to 2 AM" },
      { days: "Thu", times: "24 hours" },
      { days: "Fri", times: "8 AM to 9 PM" },
      { days: "Sat and Sun", times: "Closed" },
    ]));

  it("names the first and last of many days", () => expect(describeWeek(weekdays(day))[0]?.days).toBe("Mon to Fri"));
});

it.each([
  ["21:00", "9 PM"],
  ["20:30", "8:30 PM"],
  ["00:00", "12 AM"],
  ["12:00", "12 PM"],
])("writes %s as %s", (time, words) => expect(formatTime(time)).toBe(words));
