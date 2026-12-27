import type { MenuGroup, MenuItem } from "./restaurant.domain";
import { findNonsense } from "./real-answer.domain";
import { isSameName, readPrice, tidy, wrongPrice } from "./typed-text";

/** The kinds most menus have, for a place without one yet. */
export const foodTypes: readonly string[] = [
  "Rice meals",
  "Noodles and pasta",
  "Soup",
  "Grilled",
  "Fried",
  "Burgers and sandwiches",
  "Snacks",
  "Sides",
  "Desserts",
  "Coffee and tea",
  "Drinks",
];

/** What someone typed, before any checks. */
export type NewItemFields = Readonly<{ name: string; price: string; groupName: string; description: string }>;

/** A dish, with who put it on which menu. */
export type AddedDish = Readonly<{ restaurantId: string; groupName: string; item: MenuItem; /** The id of a person. */ addedBy: string }>;

/** What one person added, the last one first. The given dishes are in the order they were added. */
export function dishesBy(personId: string, added: readonly AddedDish[]): readonly AddedDish[] {
  return added.filter(({ addedBy }) => addedBy === personId).reverse();
}

/** What to fix, in words, by box. */
export type NewItemMistakes = Readonly<Partial<Record<"name" | "price" | "groupName" | "description", string>>>;

export type NewItemResult =
  | Readonly<{ ok: true; groupName: string; item: MenuItem }>
  | Readonly<{ ok: false; mistakes: NewItemMistakes }>;

export function readNewItem(fields: NewItemFields, menu: readonly MenuGroup[]): NewItemResult {
  const name = tidy(fields.name);
  const price = readPrice(fields.price);
  const typedGroup = tidy(fields.groupName);
  const description = tidy(fields.description);
  const group = menu.find((group) => isSameName(group.name, typedGroup));
  const twin = group?.items.find((item) => isSameName(item.name, name));

  const nameMistake = name === "" ? "Enter the name of the item." : findNonsense(name);
  // A group that is there already was checked before.
  const groupMistake = typedGroup === "" ? "Choose a food type, or name a new one." : group ? undefined : findNonsense(typedGroup);
  const descriptionMistake = description === "" ? undefined : findNonsense(description);

  if (nameMistake || price === undefined || groupMistake || descriptionMistake || twin) {
    return {
      ok: false,
      mistakes: {
        ...(nameMistake && { name: nameMistake }),
        ...(twin && { name: `${twin.name} is already in ${group?.name}.` }),
        ...(price === undefined && { price: wrongPrice }),
        ...(groupMistake && { groupName: groupMistake }),
        ...(descriptionMistake && { description: descriptionMistake }),
      },
    };
  }
  return { ok: true, groupName: group?.name ?? typedGroup, item: { name, price, ...(description && { description }) } };
}

/** The menu with the item at the end of its group. A group it doesn't have yet goes last. */
export function addToMenu(menu: readonly MenuGroup[], groupName: string, item: MenuItem): readonly MenuGroup[] {
  if (!menu.some((group) => group.name === groupName)) return [...menu, { name: groupName, items: [item] }];
  return menu.map((group) => (group.name === groupName ? { ...group, items: [...group.items, item] } : group));
}
