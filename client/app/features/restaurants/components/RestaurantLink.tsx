import type { ReactNode } from "react";
import { Link } from "react-router";
import { addressOfRestaurant } from "../domain/restaurant-page.domain";

type Props = { restaurantId: string; className?: string; onOpen?: () => void; children: ReactNode };

/** Opens a restaurant's page. It loads as soon as someone points at or touches the link. */
export default function RestaurantLink({ restaurantId, className, onOpen, children }: Props) {
  return (
    <Link
      to={addressOfRestaurant(restaurantId)}
      // Tells the page that going back leads to where the visitor was.
      state={{ cameFromFeed: true }}
      prefetch="intent"
      viewTransition
      onClick={onOpen}
      className={className}
    >
      {children}
    </Link>
  );
}
