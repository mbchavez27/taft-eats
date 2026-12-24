import type { Photo } from "../domain/restaurant.domain";

/** Lets the browser pick the smallest file that still looks sharp. Goes with `sizes`. */
export function sourcesOf({ small, medium, large }: Photo) {
  return { src: small, srcSet: `${small} 640w, ${medium} 1280w, ${large} 2560w` };
}
