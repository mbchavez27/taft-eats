import NavTooltip from "~/components/shared/NavTooltip";
import PageLink from "~/components/shared/PageLink";
import { useViewLinks } from "../hooks/use-view-links";

// The fill, the halves and the words must move together, so they share one timing.
const motion = "duration-300 ease-[cubic-bezier(0.32,0.72,0,1)]";

/**
 * Switches the feed between list and map. The active half opens up to show its name. Both open to
 * the same width, so the rest of the navbar stays still.
 */
export default function ViewSwitch() {
  const links = useViewLinks();
  const currentIndex = links.findIndex((link) => link.isCurrent);

  return (
    <div
      role="group"
      aria-label="View"
      className="relative flex rounded-md bg-ink/20 inset-ring inset-ring-surface/25"
    >
      {/* The fill behind the active half. It slides past the closed half, which is w-11. */}
      {currentIndex !== -1 && (
        <span
          aria-hidden="true"
          className={`absolute inset-y-0.5 left-0.5 w-31 rounded-sm bg-surface transition-transform ${motion} ${currentIndex === 1 ? "translate-x-11" : ""}`}
        />
      )}
      {links.map(({ view, label, Icon, to, isCurrent }) => (
        <PageLink
          key={view}
          to={to}
          viewTransition={!isCurrent}
          aria-label={label}
          aria-current={isCurrent ? "true" : undefined}
          className={`group relative flex h-9 items-center justify-center rounded-md text-sm font-medium transition-[width,color] active:opacity-70 ${motion} ${isCurrent ? "w-32 text-primary" : "w-11 text-surface"}`}
        >
          <Icon aria-hidden="true" className="size-5 shrink-0" />
          <span
            aria-hidden="true"
            className={`overflow-hidden whitespace-nowrap transition-[max-width,margin,opacity] ${motion} ${isCurrent ? "ml-1.5 max-w-22" : "max-w-0 opacity-0"}`}
          >
            {label}
          </span>
          {!isCurrent && <NavTooltip label={label} />}
        </PageLink>
      ))}
    </div>
  );
}
