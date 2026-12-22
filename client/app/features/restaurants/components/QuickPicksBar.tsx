import type { IconType } from "react-icons";
import { LuChevronLeft, LuChevronRight } from "react-icons/lu";
import { Link } from "react-router";
import type { FeedSection } from "../domain/feed-sections.domain";
import type { RowScroll } from "../hooks/use-row-scroll";
import SectionTabs from "./SectionTabs";

type Props = {
  sections: readonly FeedSection[];
  chosen: FeedSection;
  panelId: string;
  /** Absent when no filter shows the whole section. */
  seeAllAddress?: string;
  scroll: RowScroll;
  onChoose: (id: FeedSection["id"]) => void;
};

/** Chooses what the row of quick picks shows, and moves through it on laptops. */
export default function QuickPicksBar({ sections, chosen, panelId, seeAllAddress, scroll, onChoose }: Props) {
  const { title } = chosen;

  return (
    <div className="flex grow basis-full items-center justify-between min-[50rem]:basis-auto">
      <SectionTabs sections={sections} chosen={chosen} panelId={panelId} onChoose={onChoose} />
      {/* Phones and tablets have no room for these. They swipe, and the filters do what See all does. */}
      <div className="hidden items-center lg:flex">
        {seeAllAddress && (
          <Link
            to={seeAllAddress}
            aria-label={`See all, ${title}`}
            className="flex h-9 items-center rounded-md px-2 text-sm font-medium whitespace-nowrap text-primary active:opacity-70"
          >
            See all
          </Link>
        )}
        {(scroll.hasMoreBefore || scroll.hasMoreAfter) && (
          <>
            <ArrowButton label={`Previous, ${title}`} Icon={LuChevronLeft} isEnabled={scroll.hasMoreBefore} onPress={() => scroll.scrollByPage(-1)} />
            <ArrowButton label={`Next, ${title}`} Icon={LuChevronRight} isEnabled={scroll.hasMoreAfter} onPress={() => scroll.scrollByPage(1)} />
          </>
        )}
      </div>
    </div>
  );
}

type ArrowButtonProps = { label: string; Icon: IconType; isEnabled: boolean; onPress: () => void };

/** Uses `aria-disabled`, because a truly disabled button would drop keyboard focus at the end of the row. */
function ArrowButton({ label, Icon, isEnabled, onPress }: ArrowButtonProps) {
  return (
    <button
      type="button"
      aria-label={label}
      aria-disabled={!isEnabled}
      onClick={() => {
        if (isEnabled) onPress();
      }}
      className="flex size-9 cursor-pointer items-center justify-center rounded-md text-ink transition-colors hover:bg-line/60 active:opacity-70 aria-disabled:cursor-default aria-disabled:opacity-30 aria-disabled:hover:bg-transparent"
    >
      <Icon aria-hidden="true" className="size-5" />
    </button>
  );
}
