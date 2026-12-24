import { useLocation } from "react-router";
import { createTabStore, useTabValue } from "~/lib/tab-store";
import type { Errand } from "../domain/errand.domain";

const current = "current";
const errands = createTabStore<Errand>();

export function rememberErrand(errand: Errand) {
  errands.set(current, errand);
}

export function finishErrand() {
  errands.set(current, undefined);
}

/** What someone wanted to do here before they signed in. */
export function useErrand(action: Errand["action"]): Errand | undefined {
  const { key } = useLocation();
  const errand = useTabValue(errands, current);
  return errand?.visit === key && errand.action === action ? errand : undefined;
}
