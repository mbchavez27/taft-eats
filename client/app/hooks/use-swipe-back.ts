import { useEffect } from "react";

/**
 * Swiping back on a phone already slides the page away. This marks those moments on the page, so
 * `app.css` can leave out our own animation instead of playing a second one.
 */
export function useSwipeBack() {
  useEffect(() => {
    const root = document.documentElement;
    const markSwipe = (event: PopStateEvent) =>
      root.toggleAttribute("data-swiped-back", event.hasUAVisualTransition === true);
    const clearMark = () => root.removeAttribute("data-swiped-back");

    window.addEventListener("popstate", markSwipe, true);
    window.addEventListener("click", clearMark, true);
    return () => {
      window.removeEventListener("popstate", markSwipe, true);
      window.removeEventListener("click", clearMark, true);
    };
  }, []);
}
