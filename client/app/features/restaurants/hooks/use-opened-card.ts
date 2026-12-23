import { useLayoutEffect, useRef, type RefObject } from "react";
import { useViewTransitionState } from "react-router";
import { addressOfRestaurant } from "../domain/restaurant-page.domain";

/** Where a card is on the home page. The same restaurant can be in both. */
export type CardList = "landmark" | "all";

type OpenedCard = Readonly<{
  cardRef: RefObject<HTMLElement | null>;
  /** True while this card's photo grows into the restaurant's page, or shrinks back from it. */
  isMoving: boolean;
  markOpened: () => void;
}>;

// Only ever set by a click, so it stays empty on the server.
let lastOpened: string | undefined;

/** Finds the one card that was clicked, so the photo grows from there and returns to it. */
export function useOpenedCard(restaurantId: string, list: CardList): OpenedCard {
  const cardRef = useRef<HTMLElement>(null);
  const cardKey = `${list}/${restaurantId}`;
  const isTurningPage = useViewTransitionState(addressOfRestaurant(restaurantId));
  const isMoving = isTurningPage && lastOpened === cardKey;
  const wasMovingAtStart = useRef(isMoving);

  // Back from the restaurant's page: pick up at the same card, even far along the landmark row.
  useLayoutEffect(() => {
    if (!wasMovingAtStart.current) return;
    cardRef.current?.scrollIntoView({ behavior: "instant", block: "nearest", inline: "nearest" });
    cardRef.current?.querySelector("a")?.focus({ preventScroll: true });
  }, []);

  return {
    cardRef,
    isMoving,
    markOpened: () => {
      lastOpened = cardKey;
    },
  };
}
