import { useViewTransitionState } from "react-router";

/**
 * True while the list and the map trade places. Both are on the home page, so this rules out the
 * animations from and to every other page, which have their own.
 */
export function useIsSwitchingView(): boolean {
  const isHomeMoving = useViewTransitionState("/");
  const isOtherPageMoving = useViewTransitionState("/:page/*");
  return isHomeMoving && !isOtherPageMoving;
}
