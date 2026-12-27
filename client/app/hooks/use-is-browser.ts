import { useSyncExternalStore } from "react";

const subscribeToNothing = () => () => {};

/** False on the server and during the first render. For maps, which only draw in a browser, and forms that need our code. */
export function useIsBrowser(): boolean {
  return useSyncExternalStore(
    subscribeToNothing,
    () => true,
    () => false,
  );
}
