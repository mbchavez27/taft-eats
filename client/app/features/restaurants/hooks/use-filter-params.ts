import { useSearchParams } from "react-router";
import { withParam, type FeedParam } from "../domain/feed-pages.domain";
import { withoutFilters } from "../domain/restaurant-filters.domain";

type UseFilterParams = Readonly<{
  params: URLSearchParams;
  changeParam: (param: FeedParam, value: string) => void;
  clearFilters: () => void;
}>;

/** Keeps the filters, sort, landmark and page in the web address, so they survive a refresh and can be shared. */
export function useFilterParams(): UseFilterParams {
  const [params, setParams] = useSearchParams();
  // Replacing keeps the back button from stepping through every letter typed.
  const options = { replace: true, preventScrollReset: true };

  return {
    params,
    changeParam: (param, value) => {
      // Read the live address: `params` can be a render behind when changes come quickly, such as
      // picking a filter right after typing, and would undo the newer change.
      setParams(withParam(new URLSearchParams(window.location.search), param, value), options);
    },
    clearFilters: () => setParams(withoutFilters(params), options),
  };
}
