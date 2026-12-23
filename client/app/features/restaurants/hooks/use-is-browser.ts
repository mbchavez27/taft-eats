import { useSyncExternalStore } from "react";

const subscribeToNothing = () => () => {};

/** False on the server and during the first render, because maps can only draw in a browser. */
export function useIsBrowser(): boolean {
  return useSyncExternalStore(
    subscribeToNothing,
    () => true,
    () => false,
  );
}
