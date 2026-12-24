import { useState } from "react";
import { LuStar } from "react-icons/lu";
import { starWord } from "../domain/new-review.domain";
import { useFirstSight } from "../hooks/use-first-sight";

type Props = { onChoose: (stars: number) => void };

const choices = [1, 2, 3, 4, 5];

/** Five stars that start a review. They light up once when they come into view, and follow the mouse and keyboard. */
export default function StarButtons({ onChoose }: Props) {
  const { ref, isSeen } = useFirstSight<HTMLDivElement>();
  const [wasPointedAt, setWasPointedAt] = useState(false);
  /** Up to which star it is filled, and where it came from, so only the new ones wait for their turn. */
  const [filled, setFilled] = useState({ from: 0, to: 0 });
  const isGreeting = isSeen && !wasPointedAt;

  function fillTo(stars: number) {
    if (stars > 0) setWasPointedAt(true);
    setFilled(({ to }) => ({ from: to, to: stars }));
  }

  function lookOf(choice: number): string {
    if (choice <= filled.to) return "fill-current motion-safe:animate-[star-pop_300ms_ease-out_backwards]";
    return `fill-gold-bright/30 ${isGreeting ? "motion-safe:animate-[star-hello_700ms_ease-in-out]" : ""}`;
  }

  return (
    <div ref={ref} className="text-center">
      <div className="flex flex-wrap justify-center text-gold" onPointerLeave={() => fillTo(0)}>
        {choices.map((choice) => (
          <button
            key={choice}
            type="button"
            aria-haspopup="dialog"
            aria-label={choice === 1 ? "Give 1 star" : `Give ${choice} stars`}
            onClick={() => onChoose(choice)}
            onPointerEnter={(event) => {
              if (event.pointerType === "mouse") fillTo(choice);
            }}
            onFocus={(event) => {
              if (event.currentTarget.matches(":focus-visible")) fillTo(choice);
            }}
            onBlur={() => fillTo(0)}
            className="flex size-12 cursor-pointer items-center justify-center rounded-md -outline-offset-2 active:opacity-70"
          >
            <LuStar
              aria-hidden="true"
              className={`size-8 md:size-9 ${lookOf(choice)}`}
              style={{ animationDelay: `${isGreeting ? choice * 90 : Math.max(0, choice - filled.from - 1) * 40}ms` }}
            />
          </button>
        ))}
      </div>
      <p aria-hidden="true" className={`text-sm font-medium ${filled.to > 0 ? "text-ink" : "text-ink-soft"}`}>
        {starWord(filled.to) || "Tap to rate"}
      </p>
    </div>
  );
}
