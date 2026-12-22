import { LuList, LuMap } from "react-icons/lu";
import { Link, useLocation } from "react-router";
import NavTooltip from "~/components/shared/NavTooltip";
import { addressForView, parseFeedView } from "../domain/feed-view.domain";
import { useFilterParams } from "../hooks/use-filter-params";

const views = [
  { view: "list", label: "See the list", Icon: LuList },
  { view: "map", label: "See the map", Icon: LuMap },
] as const;

/** Switches the feed between list and map, keeping the filters. On other pages, neither is active. */
export default function ViewSwitch() {
  const isOnFeed = useLocation().pathname === "/";
  const { params } = useFilterParams();
  const current = isOnFeed ? parseFeedView(params) : undefined;

  return (
    <div
      role="group"
      aria-label="View"
      className="relative flex rounded-md bg-ink/20 inset-ring inset-ring-surface/25"
    >
      {/* The fill behind the active icon. It slides across when the view changes. */}
      {current && (
        <span
          aria-hidden="true"
          className={`absolute inset-y-0.5 left-0.5 w-[calc(50%-4px)] rounded-sm bg-surface transition-transform duration-200 ${current === "map" ? "translate-x-[calc(100%+4px)]" : ""}`}
        />
      )}
      {views.map(({ view, label, Icon }) => (
        <Link
          key={view}
          to={addressForView(view, params)}
          aria-label={label}
          aria-current={view === current ? "true" : undefined}
          className="group relative flex h-11 w-11 items-center justify-center rounded-md text-surface transition-colors duration-200 active:opacity-70 aria-[current=true]:text-primary md:h-9"
        >
          <Icon aria-hidden="true" className="size-5" />
          <NavTooltip label={label} />
        </Link>
      ))}
    </div>
  );
}
