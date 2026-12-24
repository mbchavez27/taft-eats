import { useSyncExternalStore } from "react";
import { addToMenu } from "../domain/menu-item.domain";
import type { MenuGroup, MenuItem, Restaurant } from "../domain/restaurant.domain";

const noMenu: readonly MenuGroup[] = [];

/** Menus someone added to, by restaurant id. Only in this browser tab, until the backend can save them. */
const changedMenus = new Map<string, readonly MenuGroup[]>();
const listeners = new Set<() => void>();

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

/** The menu of a place, with the items added since the page was loaded. */
export function useMenu({ id, menu: savedMenu = noMenu }: Pick<Restaurant, "id" | "menu">) {
  const menu = useSyncExternalStore(
    subscribe,
    () => changedMenus.get(id) ?? savedMenu,
    () => savedMenu,
  );

  function addItem(groupName: string, item: MenuItem) {
    changedMenus.set(id, addToMenu(menu, groupName, item));
    listeners.forEach((listener) => listener());
  }

  return { menu, addItem };
}
