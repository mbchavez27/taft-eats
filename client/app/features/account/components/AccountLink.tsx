import { useEffect, useRef, useState, type FocusEvent, type MouseEvent } from "react";
import { LuCircleUser } from "react-icons/lu";
import { useLocation } from "react-router";
import PageLink from "~/components/shared/PageLink";
import { useAccount } from "../hooks/use-account";
import AccountCard from "./AccountCard";

const accountPages = ["/sign-in", "/sign-up"];

/** Long enough to forgive a mouse that slips off the card for a moment. */
const closeDelayMs = 150;

const triggerStyle = "group flex h-11 cursor-pointer items-center gap-1.5 rounded-md px-2.5 text-sm font-medium active:opacity-70";

/**
 * Sign in, or the name of who is signed in. Opens a small card on hover and keyboard focus. Touch
 * screens have no hover, so a tap goes straight to the sign in page, and a tap on a name opens the card.
 */
export default function AccountLink() {
  const account = useAccount();
  const { pathname } = useLocation();
  const isCurrentPage = !account && accountPages.includes(pathname);
  const [isOpen, setIsOpen] = useState(false);
  const box = useRef<HTMLDivElement>(null);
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

  /** Keeps the place of a keyboard user when the card they are in goes away. */
  function leaveCard() {
    if (box.current?.contains(document.activeElement)) box.current.querySelector<HTMLElement>("a, button")?.focus();
    close();
  }

  function handleFocus(event: FocusEvent) {
    if (event.currentTarget.matches(":focus-visible")) open();
  }

  function handleNameClick({ nativeEvent }: MouseEvent) {
    const isMouse = nativeEvent instanceof PointerEvent && nativeEvent.pointerType === "mouse";
    // A mouse already opened it by pointing at it.
    if (isMouse || !isOpen) open();
    else close();
  }

  useEffect(() => {
    if (!isCardShown) return;
    function closeOnEscape(event: KeyboardEvent) {
      if (event.key !== "Escape") return;
      // Do not lose the keyboard user's place when the card they are in goes away.
      if (box.current?.contains(document.activeElement)) box.current.querySelector<HTMLElement>("a, button")?.focus();
      setIsOpen(false);
    }
    function closeFromOutside(event: PointerEvent) {
      if (event.target instanceof Node && !box.current?.contains(event.target)) setIsOpen(false);
    }
    document.addEventListener("keydown", closeOnEscape);
    document.addEventListener("pointerdown", closeFromOutside);
    return () => {
      document.removeEventListener("keydown", closeOnEscape);
      document.removeEventListener("pointerdown", closeFromOutside);
    };
  }, [isCardShown]);

  const label = (
    <>
      {/* On hover, the circle (first shape) fills with cream and the person inside turns green. */}
      <LuCircleUser
        aria-hidden="true"
        className="size-6 shrink-0 *:transition-colors *:duration-200 group-hover:*:first:fill-surface group-hover:*:not-first:stroke-primary group-focus-visible:*:first:fill-surface group-focus-visible:*:not-first:stroke-primary group-aria-expanded:*:first:fill-surface group-aria-expanded:*:not-first:stroke-primary"
      />
      {/* A long name is cut off with "…". */}
      <span className="max-w-40 truncate">{account?.name ?? "Sign in"}</span>
    </>
  );

  return (
    <div
      ref={box}
      className="relative"
      onPointerEnter={(event) => {
        if (event.pointerType === "mouse") open();
      }}
      onPointerLeave={(event) => {
        if (event.pointerType !== "mouse") return;
        window.clearTimeout(closeTimer.current);
        closeTimer.current = window.setTimeout(() => setIsOpen(false), closeDelayMs);
      }}
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) close();
      }}
    >
      {account ? (
        <button type="button" aria-expanded={isCardShown} onClick={handleNameClick} onFocus={handleFocus} className={triggerStyle}>
          <span className="sr-only">Your account: </span>
          {label}
        </button>
      ) : (
        <PageLink
          to="/sign-in"
          viewTransition
          aria-current={isCurrentPage ? "page" : undefined}
          aria-expanded={isCurrentPage ? undefined : isCardShown}
          aria-label="Sign in"
          onClick={close}
          onFocus={handleFocus}
          className={triggerStyle}
        >
          {label}
        </PageLink>
      )}
      {/* Grows out of the link and shrinks back into it. `invisible` keeps the closed card away from
          the mouse, keyboard and screen readers. The padding joins the card to the link, so the
          mouse can cross without closing it. */}
      <div
        className={`absolute top-full right-2.5 origin-top-right pt-2.5 transition-[opacity,scale,visibility] ease-[cubic-bezier(0.32,0.72,0,1)] ${isCardShown ? "duration-300" : "invisible scale-90 opacity-0 duration-200"}`}
      >
        <AccountCard onChoose={leaveCard} />
      </div>
    </div>
  );
}
