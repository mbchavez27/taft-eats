import { useEffect, useRef, useState, type CSSProperties, type FocusEvent, type FormEvent } from "react";
import { flushSync } from "react-dom";
import { LuSearch, LuX } from "react-icons/lu";
import { Form, useLocation } from "react-router";
import NavTooltip from "~/components/shared/NavTooltip";
import { useIsFullWidth } from "~/hooks/use-is-full-width";
import { useFilterParams } from "../hooks/use-filter-params";

/** Peeking is open under the mouse, before anyone clicks to type. */
type BoxState = "closed" | "peeking" | "typing";

/** Long enough to forgive a mouse that slips off the box for a moment. */
const closeDelayMs = 150;

/**
 * A search icon in a small box that grows from right to left into a search box, on hover or click.
 * Phones have no room beside it, so there it takes the whole row.
 * Filters the feed while typing. On any other page, pressing Enter opens the feed with the results.
 */
export default function RestaurantSearch() {
  const inputRef = useRef<HTMLInputElement>(null);
  const slotRef = useRef<HTMLDivElement>(null);
  const openButtonRef = useRef<HTMLButtonElement>(null);
  const closeTimer = useRef<number>(undefined);
  const [box, setBox] = useState<BoxState>("closed");
  const isOpen = box !== "closed";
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

  function openAs(next: "peeking" | "typing") {
    window.clearTimeout(closeTimer.current);
    const slot = slotRef.current?.getBoundingClientRect();
    if (slot) setSpaceOnRight(document.documentElement.clientWidth - slot.right);
    // Drop anything typed earlier but never searched for.
    if (!isOpen && inputRef.current) inputRef.current.value = search;
    setBox(next);
  }

  function startTyping() {
    // Show the box right away: phones open the keyboard only when focus moves during the tap.
    flushSync(() => openAs("typing"));
    inputRef.current?.focus();
  }

  function close() {
    window.clearTimeout(closeTimer.current);
    setBox("closed");
    openButtonRef.current?.focus();
  }

  function clearAndClose() {
    if (inputRef.current) inputRef.current.value = "";
    if (isOnFeed) changeParam("search", "");
    close();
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
    if (!isStillInside) setBox("closed");
  }

  return (
    // Holds the closed box's place, so nothing in the navbar moves when it grows.
    <div ref={slotRef} className="relative mr-1 h-11 w-11 lg:mr-3 md:h-9">
      <Form
        role="search"
        aria-label="Places to eat"
        action="/"
        viewTransition={isFullWidth}
        onSubmit={handleSubmit}
        onBlur={handleBlur}
        onPointerEnter={(event) => {
          window.clearTimeout(closeTimer.current);
          if (event.pointerType === "mouse" && !isOpen) openAs("peeking");
        }}
        onPointerLeave={() => {
          if (box !== "peeking") return;
          closeTimer.current = window.setTimeout(() => {
            setBox((now) => (now === "peeking" ? "closed" : now));
          }, closeDelayMs);
        }}
        onKeyDown={(event) => {
          if (event.key !== "Escape" || !isOpen) return;
          event.preventDefault();
          clearAndClose();
        }}
        style={{ "--space-on-right": `${spaceOnRight}px` } as CSSProperties}
        className={`absolute inset-y-0 z-10 rounded-md bg-primary transition-[width,right] duration-400 ease-[cubic-bezier(0.32,0.72,0,1)] ${
          isOpen
            ? "right-[calc(1.25rem-var(--space-on-right))] w-[calc(100cqi-2.5rem)] sm:right-[calc(2.5rem-var(--space-on-right))] sm:w-[calc(100cqi-5rem)] md:right-0 md:w-64"
            : "right-0 w-11"
        }`}
      >
        {/* Filled while results are showing, like the active half of the list and map switch. */}
        <div
          className={`relative h-full rounded-md inset-ring inset-ring-surface/25 transition-colors duration-200 ${isShowingResults ? "bg-surface text-primary" : "bg-ink/20 text-surface"}`}
        >
          <input
            ref={inputRef}
            type="search"
            name="search"
            aria-label="Search by name or cuisine"
            placeholder="Search by name or cuisine"
            autoComplete="off"
            defaultValue={search}
            onFocus={() => setBox("typing")}
            onChange={(event) => {
              if (isOnFeed) changeParam("search", event.target.value);
            }}
            className={`block h-full w-full min-w-0 rounded-md bg-transparent text-base text-surface transition-opacity duration-200 placeholder:text-surface/85 md:text-sm [&::-webkit-search-cancel-button]:hidden ${isOpen ? "px-10" : "invisible opacity-0"}`}
          />
          <button
            ref={openButtonRef}
            type="button"
            aria-label={label}
            aria-expanded={isOpen}
            // Inside the open box this is only a picture, so Tab goes from the text to the X.
            tabIndex={isOpen ? -1 : undefined}
            onClick={startTyping}
            className="group absolute inset-y-0 left-0 flex w-11 cursor-pointer items-center justify-center rounded-md active:opacity-70"
          >
            <LuSearch aria-hidden="true" className="size-5" />
            {!isOpen && <NavTooltip label={label} />}
          </button>
          {/* Waits until someone types. While peeking, it would sit right under the mouse, and a click
              meant for the text would close the box. */}
          {box === "typing" && (
            <button
              type="button"
              aria-label="Clear and close search"
              onClick={clearAndClose}
              className="absolute inset-y-0 right-0 flex w-10 cursor-pointer items-center justify-center rounded-md text-surface/85 hover:text-surface active:opacity-70"
            >
              <LuX aria-hidden="true" className="size-5" />
            </button>
          )}
        </div>
      </Form>
    </div>
  );
}
