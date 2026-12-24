import { useId } from "react";
import { LuCircleAlert, LuStar } from "react-icons/lu";
import { starWord } from "../domain/new-review.domain";

type Props = {
  /** Absent until someone chooses. */
  stars?: number;
  /** What to fix, in words. */
  mistake?: string;
  onChange: (stars: number) => void;
};

const choices = [1, 2, 3, 4, 5];

/** Five large stars to choose from, with a word for the choice. Real radio buttons, so the arrow keys work. */
export default function StarPicker({ stars = 0, mistake, onChange }: Props) {
  const mistakeId = useId();

  return (
    <fieldset aria-describedby={mistake && mistakeId}>
      <legend className="sr-only">How was it?</legend>
      <div className="flex flex-wrap justify-center text-gold">
        {choices.map((choice) => (
          <label
            key={choice}
            className="flex size-13 cursor-pointer items-center justify-center rounded-md outline-offset-0 outline-primary has-focus-visible:outline-2"
          >
            <input
              type="radio"
              name="stars"
              value={choice}
              checked={choice === stars}
              onChange={() => onChange(choice)}
              className="peer sr-only"
            />
            <span className="sr-only">
              {choice} {choice === 1 ? "star" : "stars"}, {starWord(choice)}
            </span>
            <LuStar
              aria-hidden="true"
              className={`size-9 transition-[scale] duration-200 peer-checked:scale-120 motion-reduce:transition-none ${choice <= stars ? "fill-current" : "fill-gold-bright/30"}`}
            />
          </label>
        ))}
      </div>
      <p aria-hidden="true" className={`mt-2 text-center text-lg tracking-tight ${stars > 0 ? "font-bold" : "text-ink-soft"}`}>
        {starWord(stars) || "Tap a star"}
      </p>
      {mistake && (
        <p id={mistakeId} className="mt-1 flex justify-center gap-1.5 text-sm font-medium">
          <LuCircleAlert aria-hidden="true" className="mt-0.5 size-4 shrink-0" />
          {mistake}
        </p>
      )}
    </fieldset>
  );
}
