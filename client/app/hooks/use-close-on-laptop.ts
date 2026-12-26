import { useEffect } from "react";

/** Matches `lg`, where the full navbar and the sidebars take over. */
const laptop = "(min-width: 64rem)";

/** Turning a tablet sideways can bring back what a panel stands in for. An open panel would block it. */
export function useCloseOnLaptop(close: () => void): void {
  useEffect(() => {
    const query = window.matchMedia(laptop);
    query.addEventListener("change", close);
    return () => query.removeEventListener("change", close);
  }, [close]);
}
