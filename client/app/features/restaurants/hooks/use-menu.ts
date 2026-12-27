import { createTabStore, useTabValue, useTabValues } from "~/lib/tab-store";
import { addToMenu, dishesBy, type AddedDish } from "../domain/menu-item.domain";
import type { MenuGroup, MenuItem, Restaurant } from "../domain/restaurant.domain";

const noMenu: readonly MenuGroup[] = [];

/** Menus someone added to, by restaurant id. */
const changedMenus = createTabStore<readonly MenuGroup[]>();

/** By place, group and dish, which is only once on a menu. */
const addedDishes = createTabStore<AddedDish>();

/** Remembers who added a dish. Its menu is kept with its place. */
export function addDish(dish: AddedDish) {
  addedDishes.set(`${dish.restaurantId}/${dish.groupName}/${dish.item.name}`, dish);
}

/** The menu of a place, with the items added since the page was loaded. */
export function useMenu({ id, menu: savedMenu = noMenu }: Pick<Restaurant, "id" | "menu">) {
  const menu = useTabValue(changedMenus, id) ?? savedMenu;

  function addItem(addedBy: string, groupName: string, item: MenuItem) {
    changedMenus.set(id, addToMenu(menu, groupName, item));
    addDish({ restaurantId: id, groupName, item, addedBy });
  }

  return { menu, addItem };
}

/** Every dish one person added since the page was loaded, the last one first. */
export function useYourDishes(name: string | undefined): readonly AddedDish[] {
  const added = useTabValues(addedDishes);
  return name === undefined ? [] : dishesBy(name, added);
}

/** Puts a new name on the dishes someone added before. */
export function renameYourDishes(from: string, to: string) {
  for (const dish of addedDishes.all()) if (dish.addedBy === from) addDish({ ...dish, addedBy: to });
}
