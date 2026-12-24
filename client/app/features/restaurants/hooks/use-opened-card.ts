import { useLayoutEffect, useRef, type RefObject } from "react";
import { NavigationType, useNavigationType, useViewTransitionState } from "react-router";
import { addressOfRestaurant } from "../domain/restaurant-page.domain";

/** Where a card is on the home page. The same restaurant can be in both. */
export type CardList = "landmark" | "all";

type OpenedCard = Readonly<{
  cardRef: RefObject<HTMLElement | null>;
  /** True while this card's photo grows into the restaurant's page, or shrinks back from it. */
  isMoving: boolean;
  /** True when the name moves along with the photo. */
  isNameMoving: boolean;
  nameRef: RefObject<HTMLElement | null>;
  markOpened: () => void;
}>;

// Only ever set by a click, so it stays empty on the server.
let lastOpened: Readonly<{ restaurantId: string; list: CardList; hasShortName: boolean; usedKeyboard: boolean }> | undefined;

/** Finds the one card that was clicked, so the photo grows from there and returns to it. */
export function useOpenedCard(restaurantId: string, list: CardList): OpenedCard {
  const cardRef = useRef<HTMLElement>(null);
  const nameRef = useRef<HTMLElement>(null);
  const isTurningPage = useViewTransitionState(addressOfRestaurant(restaurantId));
  const opened = lastOpened?.restaurantId === restaurantId ? lastOpened : undefined;
  // Someone who came from a shared link never clicked a card, so the one in "All places" stands in.
  const isMoving = isTurningPage && list === (opened?.list ?? "all");
  const isGoingBack = useNavigationType() === NavigationType.Pop;
  const isReturning = useRef(isMoving && isGoingBack);

  // Back from the restaurant's page: pick up at the same card, even far along the landmark row.
  useLayoutEffect(() => {
    if (!isReturning.current) return;
    cardRef.current?.scrollIntoView({ behavior: "instant", block: "nearest", inline: "nearest" });
    // Only show the focus to people using a keyboard, or the card would open up for everyone else.
    // TypeScript doesn't know `focusVisible` yet. Browsers without it ignore it.
    const options: FocusOptions & { focusVisible: boolean } = {
      preventScroll: true,
      focusVisible: lastOpened?.usedKeyboard === true,
    };
    cardRef.current?.querySelector("a")?.focus(options);
  }, []);

  return {
    cardRef,
    isMoving,
    // Long names break into other lines on the page, so moving them would look messy.
    isNameMoving: isMoving && opened?.hasShortName === true,
    nameRef,
    markOpened: () => {
      lastOpened = {
        restaurantId,
        list,
        hasShortName: isOneLine(nameRef.current),
        usedKeyboard: cardRef.current?.querySelector("a:focus-visible") != null,
      };
    },
  };
}

function isOneLine(element: HTMLElement | null): boolean {
  if (!element) return false;
  return element.offsetHeight < 2 * parseFloat(getComputedStyle(element).lineHeight);
}
