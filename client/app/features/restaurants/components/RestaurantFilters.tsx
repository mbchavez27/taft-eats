import { useEffect, type RefObject } from "react";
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
  searchRef: RefObject<HTMLInputElement | null>;
  onChange: (param: FilterParam, value: string) => void;
};

export default function RestaurantFilters({ filters, cuisines, searchRef, onChange }: Props) {
  // The browser owns the text while someone types, because the address updates a moment later and
  // would undo fast typing. Catch up only when the address changes from elsewhere, such as the logo.
  useEffect(() => {
    const input = searchRef.current;
    if (input && input !== document.activeElement) input.value = filters.search;
  }, [filters.search, searchRef]);

  return (
    <form
      role="search"
      aria-label="Places to eat"
      onSubmit={(event) => event.preventDefault()}
      className="grid gap-2 md:grid-cols-2 md:gap-x-10"
    >
      <input
        ref={searchRef}
        type="search"
        name="search"
        aria-label="Search by name or cuisine"
        placeholder="Search by name or cuisine"
        autoComplete="off"
        defaultValue={filters.search}
        onChange={(event) => onChange("search", event.target.value)}
        className="h-11 w-full min-w-0 rounded-md border border-zinc-500 bg-white px-3 text-base text-zinc-900 placeholder:text-zinc-600"
      />
      <div className="grid grid-cols-[repeat(auto-fit,minmax(6.9rem,1fr))] gap-1.5">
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
    </form>
  );
}
