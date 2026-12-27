import { useEffect, useRef, useState, type CSSProperties, type FocusEvent, type FormEvent } from "react";
import { flushSync } from "react-dom";
import { LuSearch, LuX } from "react-icons/lu";
import { Form, useLocation } from "react-router";
import NavTooltip from "~/components/shared/NavTooltip";
import { useIsFullWidth } from "~/hooks/use-is-full-width";
import { useFilterParams } from "../hooks/use-filter-params";

/**
 * Laptops always show the search box. Phones and tablets show an icon that grows from right to left
 * into the box on a tap. Phones have no room beside it, so there it takes the whole row.
 * Filters the feed while typing. On any other page, pressing Enter opens the feed with the results.
 */
export default function RestaurantSearch() {
  const inputRef = useRef<HTMLInputElement>(null);
  const slotRef = useRef<HTMLDivElement>(null);
  const openButtonRef = useRef<HTMLButtonElement>(null);
  /** Only matters on phones and tablets. */
  const [isOpen, setIsOpen] = useState(false);
  // How far the box sits from the right edge of the screen. Phones need it to fill the row.
  const [spaceOnRight, setSpaceOnRight] = useState(0);
  const isOnFeed = useLocation().pathname === "/";
  const isFullWidth = useIsFullWidth();
  const { params, changeParam } = useFilterParams();
  const search = params.get("search") ?? "";
  const label = search ? `Search: ${search}` : "Search";
  const isShowingResults = !isOpen && search !== "";

  // The browser owns the text while someone types, because the address updates a moment later and
  // would undo fast typing. Catch up only when the address changes from elsewhere, such as the logo.
  useEffect(() => {
    const input = inputRef.current;
    if (input && input !== document.activeElement) input.value = search;
  }, [search]);

  function open() {
    const slot = slotRef.current?.getBoundingClientRect();
    if (slot) setSpaceOnRight(document.documentElement.clientWidth - slot.right);
    // Drop anything typed earlier but never searched for.
    if (inputRef.current) inputRef.current.value = search;
    // Show the box right away: phones open the keyboard only when focus moves during the tap.
    flushSync(() => setIsOpen(true));
    inputRef.current?.focus();
  }

  function close() {
    setIsOpen(false);
    // Laptops have no button to go back to, but the text still has to catch up with the address.
    inputRef.current?.blur();
    openButtonRef.current?.focus();
  }

  /** Clears the text first, so people can type again. With nothing left to clear, closes the box. */
  function clearOrClose() {
    const input = inputRef.current;
    if (!input || input.value === "") {
      close();
      return;
    }
    input.value = "";
    if (isOnFeed) changeParam("search", "");
    input.focus();
  }

  function handleSubmit(event: FormEvent) {
    // The feed is already filtered, so closing the box is enough to show the results.
    if (isOnFeed) event.preventDefault();
    close();
  }

  function handleBlur(event: FocusEvent<HTMLFormElement>) {
    // Switching to another window also blurs, but the box keeps its place there.
    const isStillInside =
      event.currentTarget.contains(event.relatedTarget) || document.activeElement === event.target;
    // On phones the open box covers the navbar, so it must not stay once someone moves on.
    if (!isStillInside) setIsOpen(false);
  }

  return (
    // Holds the closed box's place, so nothing in the navbar moves when it grows.
    <div ref={slotRef} className="relative mr-1 h-11 w-11 md:h-9 lg:mr-3 lg:w-[min(16rem,25cqi)]">
      <Form
        role="search"
        aria-label="Places to eat"
        action="/"
        viewTransition={isFullWidth}
        onSubmit={handleSubmit}
        onBlur={handleBlur}
        onKeyDown={(event) => {
          if (event.key !== "Escape" || event.target === openButtonRef.current) return;
          event.preventDefault();
          clearOrClose();
        }}
        style={{ "--space-on-right": `${spaceOnRight}px` } as CSSProperties}
        className={`absolute inset-y-0 z-10 rounded-md bg-primary transition-[width,right] duration-400 ease-[cubic-bezier(0.32,0.72,0,1)] lg:w-full lg:transition-none ${
          isOpen
            ? "right-[calc(1.25rem-var(--space-on-right))] w-[calc(100cqi-2.5rem)] sm:right-[calc(2.5rem-var(--space-on-right))] sm:w-[calc(100cqi-5rem)] md:right-0 md:w-64"
            : "right-0 w-11"
        }`}
      >
        {/* The small box is filled while results are showing, like the active half of the list and map switch. */}
        <div
          className={`relative h-full rounded-md inset-ring inset-ring-surface/25 transition-colors duration-200 ${isShowingResults ? "bg-surface text-primary lg:bg-ink/20 lg:text-surface" : "bg-ink/20 text-surface"}`}
        >
          <input
            ref={inputRef}
            type="search"
            name="search"
            aria-label="Search places or dishes"
            placeholder="Search places or dishes"
            autoComplete="off"
            defaultValue={search}
            onChange={(event) => {
              if (isOnFeed) changeParam("search", event.target.value);
            }}
            className={`peer block h-full w-full min-w-0 rounded-md bg-transparent text-base text-surface transition-opacity duration-200 placeholder:text-surface/85 md:text-sm lg:visible lg:px-10 lg:opacity-100 [&::-webkit-search-cancel-button]:hidden ${isOpen ? "px-10" : "invisible opacity-0"}`}
          />
          <LuSearch
            aria-hidden="true"
            className="pointer-events-none absolute inset-y-0 left-3 my-auto hidden size-5 lg:block"
          />
          <button
            ref={openButtonRef}
            type="button"
            aria-label={label}
            aria-expanded={isOpen}
            // Inside the open box this is only a picture, so Tab goes from the text to the X.
            tabIndex={isOpen ? -1 : undefined}
            onClick={open}
            className="group absolute inset-y-0 left-0 flex w-11 cursor-pointer items-center justify-center rounded-md active:opacity-70 lg:hidden"
          >
            <LuSearch aria-hidden="true" className="size-5" />
            {!isOpen && <NavTooltip label={label} />}
          </button>
          <button
            type="button"
            aria-label="Clear or close search"
            // Safari would take the cursor out of the box here, which closes it before the click counts.
            onMouseDown={(event) => event.preventDefault()}
            onClick={clearOrClose}
            className={`absolute inset-y-0 right-0 w-10 cursor-pointer items-center justify-center rounded-md text-surface/85 hover:text-surface active:opacity-70 lg:flex lg:peer-placeholder-shown:hidden ${isOpen ? "flex" : "hidden"}`}
          >
            <LuX aria-hidden="true" className="size-5" />
          </button>
        </div>
      </Form>
    </div>
  );
}
