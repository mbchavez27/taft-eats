import { useEffect, useRef, type FormEvent } from "react";
import { LuSearch } from "react-icons/lu";
import { Form, useLocation } from "react-router";
import { useFilterParams } from "../hooks/use-filter-params";

/** Filters the feed while typing. On any other page, pressing Enter opens the feed with the results. */
export default function RestaurantSearch() {
  const inputRef = useRef<HTMLInputElement>(null);
  const isOnFeed = useLocation().pathname === "/";
  const { params, changeFilter } = useFilterParams();
  const search = params.get("search") ?? "";

  // The browser owns the text while someone types, because the address updates a moment later and
  // would undo fast typing. Catch up only when the address changes from elsewhere, such as the logo.
  useEffect(() => {
    const input = inputRef.current;
    if (input && input !== document.activeElement) input.value = search;
  }, [search]);

  function handleSubmit(event: FormEvent) {
    // The feed is already filtered. Leaving the box closes the phone's keyboard.
    if (isOnFeed) event.preventDefault();
    inputRef.current?.blur();
  }

  return (
    <Form role="search" aria-label="Places to eat" action="/" onSubmit={handleSubmit} className="relative">
      <LuSearch
        aria-hidden="true"
        className="pointer-events-none absolute top-1/2 left-3 size-4.5 -translate-y-1/2 text-surface/85"
      />
      <input
        ref={inputRef}
        type="search"
        name="search"
        aria-label="Search by name or cuisine"
        placeholder="Search by name or cuisine"
        autoComplete="off"
        defaultValue={search}
        onChange={(event) => {
          if (isOnFeed) changeFilter("search", event.target.value);
        }}
        className="block h-11 w-full min-w-0 rounded-md border border-surface/25 bg-ink/20 pr-3 pl-9.5 text-base text-surface placeholder:text-surface/85 md:h-9 md:text-sm [&::-webkit-search-cancel-button]:brightness-0 [&::-webkit-search-cancel-button]:invert"
      />
    </Form>
  );
}
