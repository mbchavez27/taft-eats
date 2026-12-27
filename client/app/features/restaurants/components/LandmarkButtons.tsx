import { useEffect, useRef } from "react";
import { pageIndexOf, type Landmark } from "../domain/landmark.domain";
import type { PageTurn } from "../hooks/use-page-turn";
import { controlStyle } from "./control-style";

type Props = {
  landmarks: readonly Landmark[];
  chosen?: Landmark;
  /** Counts from 0. Phones show every page in one line. */
  page: number;
  /** The side a new page slides in from. */
  turn?: PageTurn;
  /** The visible label beside the buttons. */
  labelId: string;
  onChoose: (id: string) => void;
};

// Plays by itself whenever a hidden button shows up. Phones have no pages to turn.
const turnStyles = {
  next: "motion-safe:md:animate-[turn-next_350ms_var(--page-ease)_backwards]",
  previous: "motion-safe:md:animate-[turn-previous_350ms_var(--page-ease)_backwards]",
};

/** Landmark names side by side. Pressing the chosen one again lets go of it. */
export default function LandmarkButtons({ landmarks, chosen, page, turn, labelId, onChoose }: Props) {
  const listRef = useRef<HTMLDivElement>(null);

  // Keeps the choice in view on phones. Scrolls only this line, never the page.
  useEffect(() => {
    const list = listRef.current;
    const button = list?.querySelector<HTMLElement>("[aria-pressed=true]");
    if (list && button) list.scrollTo({ left: button.offsetLeft - (list.clientWidth - button.offsetWidth) / 2 });
  }, [chosen?.id]);

  return (
    <div
      ref={listRef}
      role="group"
      aria-labelledby={labelId}
      className="relative flex min-w-0 gap-x-2 md:flex-wrap lg:gap-x-3 max-md:overflow-x-auto max-md:mask-[linear-gradient(to_right,black_calc(100%-3rem),transparent)] max-md:pr-12 max-md:[scrollbar-width:none] motion-safe:max-md:scroll-smooth"
    >
      {landmarks.map((landmark, index) => {
        const isChosen = landmark === chosen;
        const isOnPage = pageIndexOf(index) === page;
        return (
          <button
            key={landmark.id}
            type="button"
            aria-label={landmark.fullName}
            aria-pressed={isChosen}
            onClick={() => onChoose(isChosen ? "" : landmark.id)}
            className={`inline-flex shrink-0 cursor-pointer max-md:focus-visible:-outline-offset-2 ${isOnPage ? (turn ? turnStyles[turn] : "") : "md:hidden"} ${controlStyle(isChosen)}`}
          >
            {/* The hidden heavier copy (`after`) saves room, so nothing shifts when one is chosen. */}
            <span
              data-name={landmark.name}
              className="inline-grid text-left after:invisible after:h-0 after:overflow-hidden after:font-medium after:content-[attr(data-name)]"
            >
              {landmark.name}
            </span>
          </button>
        );
      })}
    </div>
  );
}
