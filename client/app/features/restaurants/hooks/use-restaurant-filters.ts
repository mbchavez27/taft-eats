import { useSearchParams } from "react-router";
import {
  parseFilters,
  type FilterParam,
  type RestaurantFilters,
} from "../domain/restaurant-filters.domain";

type UseRestaurantFilters = Readonly<{
  filters: RestaurantFilters;
  changeFilter: (param: FilterParam, value: string) => void;
  clearFilters: () => void;
}>;

/** Keeps the filters in the web address, so they survive a refresh and can be shared. */
export function useRestaurantFilters(cuisines: readonly string[]): UseRestaurantFilters {
  const [params, setParams] = useSearchParams();
  // Replacing keeps the back button from stepping through every letter typed.
  const options = { replace: true, preventScrollReset: true };

  return {
    filters: parseFilters(params, cuisines),
    changeFilter: (param, value) => {
      const next = new URLSearchParams(params);
      if (value === "") next.delete(param);
      else next.set(param, value);
      setParams(next, options);
    },
    clearFilters: () => setParams({}, options),
  };
}
