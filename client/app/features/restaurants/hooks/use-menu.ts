import { createTabStore, useTabValue } from "~/lib/tab-store";
import { addToMenu } from "../domain/menu-item.domain";
import type { MenuGroup, MenuItem, Restaurant } from "../domain/restaurant.domain";

const noMenu: readonly MenuGroup[] = [];

/** Menus someone added to, by restaurant id. */
const changedMenus = createTabStore<readonly MenuGroup[]>();

/** The menu of a place, with the items added since the page was loaded. */
export function useMenu({ id, menu: savedMenu = noMenu }: Pick<Restaurant, "id" | "menu">) {
  const menu = useTabValue(changedMenus, id) ?? savedMenu;

  function addItem(groupName: string, item: MenuItem) {
    changedMenus.set(id, addToMenu(menu, groupName, item));
  }

  return { menu, addItem };
}
