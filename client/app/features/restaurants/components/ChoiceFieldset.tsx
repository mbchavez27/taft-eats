import { useId, useState } from "react";
import { LuCheck } from "react-icons/lu";
import ViewMoreButton from "./ViewMoreButton";

export type Choice = Readonly<{ value: string; label: string }>;

type Props = {
  label: string;
  /** Radio buttons allow one choice, checkboxes any number. */
  type: "radio" | "checkbox";
  choices: readonly Choice[];
  /** An empty value stands for "Any". */
  chosen: readonly string[];
  /** How many show before View more. */
  firstCount: number;
  onPick: (value: string) => void;
};

// The outline is painted 4px inside on phones, so a choice looks small but is still easy to tap.
const base =
  "relative isolate inline-flex min-h-11 items-center rounded-md px-3.5 text-[0.9375rem] font-medium whitespace-nowrap outline-primary transition-colors duration-200 before:absolute before:inset-x-0 before:inset-y-1 before:-z-10 before:rounded-md before:border before:transition-colors before:duration-200 has-focus-visible:outline-2 active:opacity-70 md:min-h-9 md:before:inset-y-0";

/** Green means a filter is on, so a chosen "Any" is only darker. */
function choiceStyle(isChosen: boolean, isAny: boolean): string {
  if (!isChosen) return `${base} text-ink-soft before:border-ink-soft/70 hover:text-ink hover:before:border-primary`;
  return `${base} ${isAny ? "text-ink before:border-ink" : "text-primary before:border-primary before:bg-primary-soft"}`;
}

/** Choices in sight as small buttons, with the rest of a long list behind View more. */
export default function ChoiceFieldset({ label, type, choices, chosen, firstCount, onPick }: Props) {
  // The same group can be on the page twice, and radio buttons with one name would share a choice.
  const name = useId();
  const [isExpanded, setIsExpanded] = useState(false);
  // What is chosen always shows, or nobody could tell which filter is on.
  const shown = choices.filter(({ value }, index) => isExpanded || index < firstCount || chosen.includes(value));

  return (
    <fieldset className="min-w-0">
      {/* Browsers put a legend on the top edge, above the padding. Floating brings it back inside. */}
      <legend className="float-left w-full text-[0.9375rem] leading-5 font-semibold text-ink">{label}</legend>
      <div className="clear-both flex flex-wrap gap-x-1.5 pt-1 md:pt-2 md:gap-y-1.5">
        {shown.map((choice) => {
          const isChosen = chosen.includes(choice.value);
          return (
            <label key={choice.value} className={choiceStyle(isChosen, choice.value === "")}>
              <input
                type={type}
                name={name}
                value={choice.value}
                checked={isChosen}
                onChange={() => onPick(choice.value)}
                className="absolute inset-0 size-full cursor-pointer appearance-none opacity-0"
              />
              {isChosen && <LuCheck aria-hidden="true" className="absolute left-1.5 size-3.5 stroke-3" />}
              {/* Moves over for the check inside the same width, so no choice jumps to another line. */}
              <span className={`transition-[translate] duration-200 motion-reduce:transition-none ${isChosen ? "translate-x-2" : ""}`}>
                {choice.label}
              </span>
            </label>
          );
        })}
      </div>
      {choices.length > firstCount && (
        <ViewMoreButton isExpanded={isExpanded} onToggle={() => setIsExpanded(!isExpanded)} />
      )}
    </fieldset>
  );
}
