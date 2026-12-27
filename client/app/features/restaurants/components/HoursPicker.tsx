import { useId, type ReactNode } from "react";
import { LuCircleAlert } from "react-icons/lu";
import { boxStyle } from "~/components/shared/box-style";
import Field from "~/components/shared/Field";
import { dayNames } from "../domain/hours.domain";
import type { HoursFields, HoursMistakes } from "../domain/new-hours.domain";

type Props = { hours: HoursFields; mistakes?: HoursMistakes; onChange: (hours: HoursFields) => void };

// iPhones center the time and move it up without these.
const timeStyle = `h-11 appearance-none leading-[2.625rem] [&::-webkit-date-and-time-value]:text-left ${boxStyle}`;
const pairStyle = "grid grid-cols-1 gap-x-4 gap-y-4 min-[20rem]:grid-cols-2 sm:gap-x-6 lg:gap-x-8";

/** The days a place is open, with one pair of times for all of them or a pair for each. */
export default function HoursPicker({ hours, mistakes = {}, onChange }: Props) {
  const { isSame, opens, closes, days } = hours;

  function changeDay(index: number, change: Partial<HoursFields["days"][number]>) {
    onChange({ ...hours, days: days.map((day, other) => (other === index ? { ...day, ...change } : day)) });
  }

  function handleSame(isDifferent: boolean) {
    // Starts from the times they already entered, so they only change the days that differ.
    onChange({ ...hours, isSame: !isDifferent, days: isDifferent ? days.map((day) => ({ ...day, opens: day.opens || opens, closes: day.closes || closes })) : days });
  }

  return (
    <>
      <OpenDays mistake={mistakes.days}>
        {days.map(({ isOpen }, index) => (
          <label
            key={dayNames[index]}
            className="flex h-11 min-w-0 cursor-pointer items-center justify-center rounded-md border border-ink-soft/70 text-[0.9375rem] font-medium text-ink-soft outline-offset-2 outline-primary transition-colors duration-200 select-none hover:border-primary has-checked:border-primary has-checked:bg-primary has-checked:text-surface has-focus-visible:outline-2"
          >
            <input type="checkbox" aria-label={dayNames[index]} checked={isOpen} onChange={(event) => changeDay(index, { isOpen: event.target.checked })} className="sr-only" />
            <span aria-hidden="true">{dayNames[index]?.slice(0, 3)}</span>
          </label>
        ))}
      </OpenDays>
      {isSame ? (
        <TimePair opens={opens} closes={closes} mistakes={mistakes} onChange={(change) => onChange({ ...hours, ...change })} />
      ) : (
        <div className="divide-y divide-line border-y border-line">
          {days.map(
            (day, index) =>
              day.isOpen && (
                <div key={dayNames[index]} role="group" aria-label={dayNames[index]} className="grid grid-cols-1 gap-x-6 gap-y-3 py-5 sm:grid-cols-[7rem_1fr]">
                  <p className="font-semibold sm:pt-9">{dayNames[index]}</p>
                  <TimePair opens={day.opens} closes={day.closes} mistakes={mistakes.byDay?.[index]} onChange={(change) => changeDay(index, change)} />
                </div>
              ),
          )}
        </div>
      )}
      <div className="space-y-1">
        <label className="flex min-h-11 w-fit cursor-pointer items-center gap-3 font-medium">
          <input type="checkbox" checked={!isSame} onChange={(event) => handleSame(event.target.checked)} className="size-5 shrink-0 cursor-pointer accent-primary" />
          Some days have different hours
        </label>
        <p className="text-sm text-ink-soft">Open 24 hours? Enter the same time in both boxes.</p>
      </div>
    </>
  );
}

function OpenDays({ mistake, children }: { mistake?: string; children: ReactNode }) {
  const id = useId();

  return (
    <div role="group" aria-labelledby={id} aria-describedby={`${id}-note`} data-wrong={mistake !== undefined} tabIndex={-1} className="rounded-md outline-offset-4 outline-primary">
      <p id={id} className="mb-1.5 font-medium">
        Open on
      </p>
      <div className="grid grid-cols-4 gap-1.5 min-[22rem]:grid-cols-7 sm:gap-2">{children}</div>
      <p id={`${id}-note`} className="flex gap-1.5 text-sm font-medium not-empty:mt-1.5">
        {mistake && (
          <>
            <LuCircleAlert aria-hidden="true" className="mt-0.5 size-4 shrink-0" />
            {mistake}
          </>
        )}
      </p>
    </div>
  );
}

type TimePairProps = {
  opens: string;
  closes: string;
  mistakes?: Pick<HoursMistakes, "opens" | "closes">;
  onChange: (change: Partial<Readonly<{ opens: string; closes: string }>>) => void;
};

function TimePair({ opens, closes, mistakes = {}, onChange }: TimePairProps) {
  return (
    <div className={pairStyle}>
      <Field label="Opens at" mistake={mistakes.opens}>
        {(box) => <input {...box} type="time" value={opens} onChange={(event) => onChange({ opens: event.target.value })} className={timeStyle} />}
      </Field>
      <Field label="Closes at" mistake={mistakes.closes}>
        {(box) => <input {...box} type="time" value={closes} onChange={(event) => onChange({ closes: event.target.value })} className={timeStyle} />}
      </Field>
    </div>
  );
}
