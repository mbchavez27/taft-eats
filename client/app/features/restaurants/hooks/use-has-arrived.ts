import { useState } from "react";
import { useViewTransitionState } from "react-router";

/** False while the page at this address is still opening, so heavy parts can wait. Then true for good. */
export function useHasArrived(address: string): boolean {
  const isTurningPage = useViewTransitionState(address);
  const [hasArrived, setHasArrived] = useState(!isTurningPage);
  if (!hasArrived && !isTurningPage) setHasArrived(true);
  return hasArrived;
}
