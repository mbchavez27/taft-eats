import { useEffect, useRef, useState } from "react";
import { LuCircleUser } from "react-icons/lu";
import { useLocation } from "react-router";
import AccountCard from "./AccountCard";
import PageLink from "./PageLink";

const accountPages = ["/sign-in", "/sign-up"];

/** Long enough to forgive a mouse that slips off the card for a moment. */
const closeDelayMs = 150;

/**
 * Opens a small card on hover and keyboard focus. Touch screens have no hover, so a tap goes
 * straight to the sign in page.
 */
export default function AccountLink() {
  const isCurrentPage = accountPages.includes(useLocation().pathname);
  const [isOpen, setIsOpen] = useState(false);
  const link = useRef<HTMLAnchorElement>(null);
  const closeTimer = useRef<number>(undefined);
  // The card would only repeat what these pages already say.
  const isCardShown = isOpen && !isCurrentPage;

  function open() {
    window.clearTimeout(closeTimer.current);
    setIsOpen(true);
  }

  function close() {
    window.clearTimeout(closeTimer.current);
    setIsOpen(false);
  }

  useEffect(() => {
    if (!isCardShown) return;
    function closeOnEscape(event: KeyboardEvent) {
      if (event.key !== "Escape") return;
      // Do not lose the keyboard user's place when the card they are in goes away.
      const isInside = link.current?.parentElement?.contains(document.activeElement);
      if (isInside) link.current?.focus();
      setIsOpen(false);
    }
    document.addEventListener("keydown", closeOnEscape);
    return () => document.removeEventListener("keydown", closeOnEscape);
  }, [isCardShown]);

  return (
    <div
      className="relative"
      onPointerEnter={(event) => {
        if (event.pointerType === "mouse") open();
      }}
      onPointerLeave={() => {
        window.clearTimeout(closeTimer.current);
        closeTimer.current = window.setTimeout(() => setIsOpen(false), closeDelayMs);
      }}
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) close();
      }}
    >
      <PageLink
        ref={link}
        to="/sign-in"
        aria-current={isCurrentPage ? "page" : undefined}
        aria-expanded={isCurrentPage ? undefined : isCardShown}
        aria-label="Sign in"
        onClick={close}
        onFocus={(event) => {
          if (event.currentTarget.matches(":focus-visible")) open();
        }}
        className="group flex h-11 items-center gap-1.5 rounded-md px-2.5 text-sm font-medium active:opacity-70"
      >
        {/* On hover, the circle (first shape) fills with cream and the person inside turns green. */}
        <LuCircleUser
          aria-hidden="true"
          className="size-6 shrink-0 *:transition-colors *:duration-200 group-hover:*:first:fill-surface group-hover:*:not-first:stroke-primary group-focus-visible:*:first:fill-surface group-focus-visible:*:not-first:stroke-primary group-aria-expanded:*:first:fill-surface group-aria-expanded:*:not-first:stroke-primary"
        />
        {/* Leaves room for a username later: a long one is cut off with "…". */}
        <span className="max-w-40 truncate">
          Sign in
        </span>
      </PageLink>
      {/* Grows out of the link and shrinks back into it. `invisible` keeps the closed card away from
          the mouse, keyboard and screen readers. The padding joins the card to the link, so the
          mouse can cross without closing it. */}
      <div
        className={`absolute top-full right-2.5 origin-top-right pt-2.5 transition-[opacity,scale,visibility] ease-[cubic-bezier(0.32,0.72,0,1)] ${isCardShown ? "duration-300" : "invisible scale-90 opacity-0 duration-200"}`}
      >
        <AccountCard onChoose={close} />
      </div>
    </div>
  );
}
