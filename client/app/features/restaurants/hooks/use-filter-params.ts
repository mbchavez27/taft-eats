import { useSearchParams } from "react-router";
import { withoutFilters, type FilterParam } from "../domain/restaurant-filters.domain";

/** `pick` is the chosen section above All places. */
type FeedParam = FilterParam | "sort" | "pick";

type UseFilterParams = Readonly<{
  params: URLSearchParams;
  changeParam: (param: FeedParam, value: string) => void;
  clearFilters: () => void;
}>;

/** Keeps the filters, sort and chosen section in the web address, so they survive a refresh and can be shared. */
export function useFilterParams(): UseFilterParams {
  const [params, setParams] = useSearchParams();
  // Replacing keeps the back button from stepping through every letter typed.
  const options = { replace: true, preventScrollReset: true };

  return {
    params,
    changeParam: (param, value) => {
      // Read the live address: `params` can be a render behind when changes come quickly, such as
      // picking a filter right after typing, and would undo the newer change.
      const next = new URLSearchParams(window.location.search);
      if (value === "") next.delete(param);
      else next.set(param, value);
      setParams(next, options);
    },
    clearFilters: () => setParams(withoutFilters(params), options),
  };
}
