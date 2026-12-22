import { useEffect, useRef, type KeyboardEvent } from "react";
import { flushSync } from "react-dom";
import { pageIndexOf, type Landmark } from "../domain/landmark.domain";
import { controlStyle } from "./control-style";

type Props = {
  landmarks: readonly Landmark[];
  chosen: Landmark;
  /** Counts from 0. Phones show every page in one line. */
  page: number;
  panelId: string;
  /** The visible label above the tabs. */
  labelId: string;
  onChoose: (id: string) => void;
  onPageChange: (page: number) => void;
};

/** The id of a tab, so its panel can be named after it. */
export function tabIdFor(panelId: string, landmark: Landmark): string {
  return `${panelId}-${landmark.id}`;
}

/** Landmark names side by side. The Tab key reaches one, and the arrow keys move between them all. */
export default function LandmarkTabs({ landmarks, chosen, page, panelId, labelId, onChoose, onPageChange }: Props) {
  const listRef = useRef<HTMLDivElement>(null);
  const isChosenShown = pageIndexOf(landmarks.indexOf(chosen)) === page;
  const firstShown = landmarks.findIndex((_, index) => pageIndexOf(index) === page);

  // Keeps the choice in view on phones. Scrolls only this line, never the page.
  useEffect(() => {
    const list = listRef.current;
    const tab = list?.querySelector<HTMLElement>("[aria-selected=true]");
    if (list && tab) list.scrollTo({ left: tab.offsetLeft - (list.clientWidth - tab.offsetWidth) / 2 });
  }, [chosen.id]);

  function handleKeyDown(event: KeyboardEvent) {
    const step = { ArrowRight: 1, ArrowLeft: -1 }[event.key];
    if (!step) return;
    event.preventDefault();
    const tabs = [...(listRef.current?.querySelectorAll<HTMLElement>("[role=tab]") ?? [])];
    // Start from the focused tab: `chosen` can be a render behind when keys come quickly.
    const current = tabs.findIndex((tab) => tab === event.target);
    const next = (current + step + landmarks.length) % landmarks.length;
    const landmark = landmarks[next];
    if (!landmark) return;
    // Turn the page first, because a hidden tab cannot take focus.
    flushSync(() => onPageChange(pageIndexOf(next)));
    tabs[next]?.focus();
    onChoose(landmark.id);
  }

  return (
    <div
      ref={listRef}
      role="tablist"
      aria-labelledby={labelId}
      onKeyDown={handleKeyDown}
      className="relative flex min-w-0 gap-x-2 md:flex-wrap lg:gap-x-3 max-md:overflow-x-auto max-md:mask-[linear-gradient(to_right,black_calc(100%-3rem),transparent)] max-md:pr-12 max-md:[scrollbar-width:none] motion-safe:max-md:scroll-smooth"
    >
      {landmarks.map((landmark, index) => {
        const isChosen = landmark === chosen;
        const isOnPage = pageIndexOf(index) === page;
        return (
          <button
            key={landmark.id}
            id={tabIdFor(panelId, landmark)}
            type="button"
            role="tab"
            aria-label={landmark.fullName}
            aria-selected={isChosen}
            aria-controls={isChosen ? panelId : undefined}
            // When the choice is on another page, the Tab key reaches the first one shown.
            tabIndex={(isChosenShown ? isChosen : index === firstShown) ? 0 : -1}
            onClick={() => onChoose(landmark.id)}
            className={`inline-flex shrink-0 cursor-pointer max-md:focus-visible:-outline-offset-2 ${isOnPage ? "" : "md:not-focus:hidden"} ${controlStyle(isChosen)}`}
          >
            {/* The hidden heavier copy (`after`) saves room, so nothing shifts when a tab is chosen. */}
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
