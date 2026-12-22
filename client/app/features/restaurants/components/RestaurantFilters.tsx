import type { RefObject } from "react";
import {
  budgetOptions,
  walkMinuteOptions,
  type FilterParam,
  type RestaurantFilters as Filters,
} from "../domain/restaurant-filters.domain";
import { formatPeso } from "../domain/restaurant.domain";
import FilterSelect from "./FilterSelect";

type Props = {
  filters: Filters;
  cuisines: readonly string[];
  groupRef: RefObject<HTMLDivElement | null>;
  onChange: (param: FilterParam, value: string) => void;
};

export default function RestaurantFilters({ filters, cuisines, groupRef, onChange }: Props) {
  return (
    <div
      ref={groupRef}
      role="group"
      aria-label="Filters"
      tabIndex={-1}
      className="grid grid-cols-[repeat(auto-fit,minmax(6.9rem,1fr))] gap-1.5 rounded-md md:max-w-md"
    >
      <FilterSelect
        label="Budget"
        name="budget"
        value={filters.maxPrice?.toString()}
        options={budgetOptions.map((price) => ({
          value: String(price),
          label: `Max ${formatPeso(price)}`,
        }))}
        onChange={(value) => onChange("budget", value)}
      />
      <FilterSelect
        label="Distance"
        name="walk"
        value={filters.maxWalkMinutes?.toString()}
        options={walkMinuteOptions.map((minutes) => ({
          value: String(minutes),
          label: `Max ${minutes} min`,
        }))}
        onChange={(value) => onChange("walk", value)}
      />
      <FilterSelect
        label="Cuisine"
        name="cuisine"
        value={filters.cuisine}
        options={cuisines.map((cuisine) => ({ value: cuisine, label: cuisine }))}
        onChange={(value) => onChange("cuisine", value)}
      />
    </div>
  );
}
