import { useMatches } from "react-router";

/** True on pages that ask for the full width of the screen, through `handle` on their route. */
export function useIsFullWidth(): boolean {
  return useMatches().some(({ handle }) => isFullWidthHandle(handle));
}

function isFullWidthHandle(handle: unknown): boolean {
  return typeof handle === "object" && handle !== null && "isFullWidth" in handle;
}
