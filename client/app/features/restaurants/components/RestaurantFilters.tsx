import { useId, type RefObject } from "react";
import { LuFootprints, LuUtensils, LuWallet } from "react-icons/lu";
import {
  budgetOptions,
  walkMinuteOptions,
  type FilterParam,
  type RestaurantFilters as Filters,
} from "../domain/restaurant-filters.domain";
import { formatPeso } from "../domain/restaurant.domain";
import SelectMenu from "./SelectMenu";
import { groupLabelStyle } from "./control-style";

type Props = {
  filters: Filters;
  cuisines: readonly string[];
  groupRef: RefObject<HTMLDivElement | null>;
  onChange: (param: FilterParam, value: string) => void;
};

export default function RestaurantFilters({ filters, cuisines, groupRef, onChange }: Props) {
  const labelId = useId();

  return (
    <div
      ref={groupRef}
      role="group"
      aria-labelledby={labelId}
      tabIndex={-1}
      className="-mr-1.5 rounded-md md:mr-0 md:flex md:items-center md:gap-x-2"
    >
      <p id={labelId} className={groupLabelStyle}>
        Filter by
      </p>
      {/* Narrow phones sit a little closer, or Cuisine drops to a second line and pushes the page down. */}
      <div className="flex flex-wrap gap-x-1 max-[23.4rem]:gap-x-0 max-[23.4rem]:*:gap-1 md:gap-x-2 lg:gap-x-3">
        <SelectMenu
          label="Budget"
          name="budget"
          Icon={LuWallet}
          value={filters.maxPrice?.toString()}
          options={budgetOptions.map((price) => ({
            value: String(price),
            label: `Max ${formatPeso(price)}`,
          }))}
          onChange={(value) => onChange("budget", value)}
        />
        <SelectMenu
          label="Distance"
          name="walk"
          Icon={LuFootprints}
          value={filters.maxWalkMinutes?.toString()}
          options={walkMinuteOptions.map((minutes) => ({
            value: String(minutes),
            label: `Max ${minutes} min`,
          }))}
          onChange={(value) => onChange("walk", value)}
        />
        <SelectMenu
          label="Cuisine"
          name="cuisine"
          Icon={LuUtensils}
          value={filters.cuisine}
          options={cuisines.map((cuisine) => ({ value: cuisine, label: cuisine }))}
          onChange={(value) => onChange("cuisine", value)}
        />
      </div>
    </div>
  );
}
