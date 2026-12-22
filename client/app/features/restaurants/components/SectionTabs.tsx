import { useRef, type KeyboardEvent } from "react";
import type { IconType } from "react-icons";
import { LuCoins, LuStar, LuTimer } from "react-icons/lu";
import type { FeedSection } from "../domain/feed-sections.domain";
import { controlStyle } from "./control-style";

const icons: Readonly<Record<FeedSection["id"], IconType>> = {
  budget: LuCoins,
  walk: LuTimer,
  rating: LuStar,
};

type Props = {
  sections: readonly FeedSection[];
  chosen: FeedSection;
  panelId: string;
  onChoose: (id: FeedSection["id"]) => void;
};

/** The id of a tab, so its panel can be named after it. */
export function tabIdFor(panelId: string, section: FeedSection): string {
  return `${panelId}-${section.id}`;
}

/** Section names side by side. Tab reaches the chosen one, and the arrow keys move between them. */
export default function SectionTabs({ sections, chosen, panelId, onChoose }: Props) {
  const listRef = useRef<HTMLDivElement>(null);

  function handleKeyDown(event: KeyboardEvent) {
    const step = { ArrowRight: 1, ArrowLeft: -1 }[event.key];
    if (!step) return;
    event.preventDefault();
    const tabs = [...(listRef.current?.querySelectorAll<HTMLElement>("[role=tab]") ?? [])];
    // Start from the focused tab: `chosen` can be a render behind when keys come quickly.
    const current = tabs.findIndex((tab) => tab === event.target);
    const next = (current + step + sections.length) % sections.length;
    const section = sections[next];
    if (!section) return;
    onChoose(section.id);
    tabs[next]?.focus();
  }

  return (
    <div
      ref={listRef}
      role="tablist"
      aria-label="Quick picks"
      onKeyDown={handleKeyDown}
      className="flex flex-wrap md:gap-x-1"
    >
      {sections.map((section) => {
        const isChosen = section === chosen;
        const Icon = icons[section.id];
        return (
          <button
            key={section.id}
            id={tabIdFor(panelId, section)}
            type="button"
            role="tab"
            aria-selected={isChosen}
            aria-controls={panelId}
            tabIndex={isChosen ? 0 : -1}
            onClick={() => onChoose(section.id)}
            className={`inline-flex cursor-pointer ${controlStyle(isChosen)}`}
          >
            <Icon aria-hidden="true" className="size-4 shrink-0" />
            {/* The hidden heavier copy (`after`) saves room, so nothing shifts when a tab is chosen. */}
            <span
              data-title={section.title}
              className="inline-grid text-left after:invisible after:h-0 after:overflow-hidden after:font-medium after:content-[attr(data-title)]"
            >
              {section.title}
            </span>
          </button>
        );
      })}
    </div>
  );
}
