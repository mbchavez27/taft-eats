import { useRef, useState } from "react";
import { LuX } from "react-icons/lu";
import { lineButtonStyle } from "~/components/shared/button-style";
import {
  budgetOptions,
  countActiveFilters,
  hasActiveFilters,
  joinTags,
  ratingOptions,
  walkMinuteOptions,
  type FilterParam,
  type OfferedFilters,
  type RestaurantFilters,
} from "../domain/restaurant-filters.domain";
import { describeMatches, formatPeso } from "../domain/restaurant.domain";
import ChoiceGroup from "./ChoiceGroup";
import CollapseButton from "./CollapseButton";
import LandmarkRow from "./LandmarkRow";
import TagChoices from "./TagChoices";

/** The browser's own checkbox, drawn as a switch: a round knob that slides over when it is on. */
const switchStyle =
  "relative h-6 w-10 shrink-0 cursor-pointer appearance-none rounded-full border border-ink-soft bg-surface outline-offset-2 outline-primary transition-colors duration-200 before:absolute before:top-1/2 before:left-1 before:size-3.5 before:-translate-y-1/2 before:rounded-full before:bg-ink-soft before:transition-[translate,background-color] before:duration-200 checked:border-primary checked:bg-primary checked:before:translate-x-4 checked:before:bg-surface motion-reduce:before:transition-none";

/** Two lines. The rest opens with View more. */
const firstCuisines = 5;

export type MapFiltersProps = {
  filters: RestaurantFilters;
  offered: OfferedFilters;
  matchCount: number;
  onChange: (param: FilterParam, value: string) => void;
  onClear: () => void;
};

type Props = MapFiltersProps & {
  /** Puts all but Open now and Landmark behind a button, where a list below needs the space. */
  isCollapsible?: boolean;
};

/** Every filter of the map. */
export default function MapFilters({ filters, offered, matchCount, onChange, onClear, isCollapsible = false }: Props) {
  const groupRef = useRef<HTMLDivElement>(null);
  const [isExpanded, setIsExpanded] = useState(false);
  // Open now and Landmark stay in sight, so only the ones behind the button count.
  const hiddenCount = countActiveFilters({ ...filters, isOpenOnly: false, landmark: undefined });

  function handleClear() {
    onClear();
    // The clear button disappears, so move focus somewhere useful.
    groupRef.current?.focus();
  }

  return (
    <div ref={groupRef} role="group" aria-label="Filters" tabIndex={-1} className="divide-y divide-line rounded-md outline-primary *:py-4 *:first:pt-0 *:last:pb-0">
      {/* The number is as tall as the clear button, so nothing jumps when that comes and goes. */}
      <div className="flex flex-wrap items-center justify-between gap-x-3">
        <p role="status" className="flex min-h-11 items-center text-lg font-bold tracking-tight text-ink md:min-h-9">
          {describeMatches(matchCount)}
        </p>
        {hasActiveFilters(filters) && (
          <button type="button" onClick={handleClear} className={lineButtonStyle}>
            <LuX aria-hidden="true" className="size-4 shrink-0" />
            Clear filters
          </button>
        )}
      </div>
      <label className="flex min-h-11 cursor-pointer items-center justify-between gap-3 text-[0.9375rem] font-semibold text-ink">
        Open now
        <input
          type="checkbox"
          role="switch"
          checked={filters.isOpenOnly ?? false}
          onChange={(event) => onChange("open", event.target.checked ? "1" : "")}
          className={switchStyle}
        />
      </label>
      <div>
        <LandmarkRow landmarks={offered.landmarks} chosen={filters.landmark} onChoose={(id) => onChange("landmark", id)} />
      </div>
      {isCollapsible && (
        // The space belongs to this box, so the row itself keeps its shape.
        <div>
          <CollapseButton isExpanded={isExpanded} onToggle={() => setIsExpanded(!isExpanded)}>
            <span className={hiddenCount > 0 ? "text-primary" : ""}>
              {hiddenCount > 0 ? `Filters · ${hiddenCount}` : "Filters"}
            </span>
          </CollapseButton>
        </div>
      )}
      {(!isCollapsible || isExpanded) && (
        <>
          <ChoiceGroup
            label="Max budget"
            value={filters.maxPrice?.toString()}
            options={budgetOptions.map((price) => ({ value: String(price), label: formatPeso(price) }))}
            onChange={(value) => onChange("budget", value)}
          />
          <ChoiceGroup
            label="Max walk"
            value={filters.maxWalkMinutes?.toString()}
            options={walkMinuteOptions.map((minutes) => ({ value: String(minutes), label: `${minutes} min` }))}
            onChange={(value) => onChange("walk", value)}
          />
          <ChoiceGroup
            label="Min rating"
            value={filters.minRating?.toString()}
            options={ratingOptions.map((rating) => ({ value: String(rating), label: `${rating} and up` }))}
            onChange={(value) => onChange("rating", value)}
          />
          <TagChoices
            tags={offered.tags}
            chosen={filters.tags}
            onChange={(tags) => onChange("tags", joinTags(tags))}
          />
          <ChoiceGroup
            label="Cuisine"
            value={filters.cuisine}
            options={offered.cuisines.map((cuisine) => ({ value: cuisine, label: cuisine }))}
            firstCount={firstCuisines}
            onChange={(value) => onChange("cuisine", value)}
          />
        </>
      )}
    </div>
  );
}
