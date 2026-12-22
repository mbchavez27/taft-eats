import { useSearchParams } from "react-router";
import type { FilterParam } from "../domain/restaurant-filters.domain";

type UseFilterParams = Readonly<{
  params: URLSearchParams;
  changeFilter: (param: FilterParam, value: string) => void;
  clearFilters: () => void;
}>;

/** Keeps the filters in the web address, so they survive a refresh and can be shared. */
export function useFilterParams(): UseFilterParams {
  const [params, setParams] = useSearchParams();
  // Replacing keeps the back button from stepping through every letter typed.
  const options = { replace: true, preventScrollReset: true };

  return {
    params,
    changeFilter: (param, value) => {
      // Read the live address: `params` can be a render behind when changes come quickly, such as
      // picking a filter right after typing, and would undo the newer change.
      const next = new URLSearchParams(window.location.search);
      if (value === "") next.delete(param);
      else next.set(param, value);
      setParams(next, options);
    },
    // Clearing filters should not close the map.
    clearFilters: () => setParams(params.get("view") === "map" ? { view: "map" } : {}, options),
  };
}
