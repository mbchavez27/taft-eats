import type { MenuGroup, MenuItem } from "./restaurant.domain";

/** What someone typed, before any checks. */
export type NewItemFields = Readonly<{ name: string; price: string; groupName: string; description: string }>;

/** A dish, with who put it on which menu. */
export type AddedDish = Readonly<{ restaurantId: string; groupName: string; item: MenuItem; addedBy: string }>;

/** What one person added, the last one first. The given dishes are in the order they were added. */
export function dishesBy(name: string, added: readonly AddedDish[]): readonly AddedDish[] {
  return added.filter(({ addedBy }) => addedBy === name).reverse();
}

/** What to fix, in words, by box. */
export type NewItemMistakes = Readonly<Partial<Record<"name" | "price" | "groupName", string>>>;

export type NewItemResult =
  | Readonly<{ ok: true; groupName: string; item: MenuItem }>
  | Readonly<{ ok: false; mistakes: NewItemMistakes }>;

function tidy(text: string): string {
  return text.trim().replace(/\s+/g, " ");
}

function isSameName(a: string, b: string): boolean {
  return a.toLowerCase() === b.toLowerCase();
}

/** Whole pesos from 1 to 99,999. Forgives "₱1,200". */
function readPrice(text: string): number | undefined {
  const digits = text.replace(/[₱,\s]/g, "");
  return /^\d{1,5}$/.test(digits) && Number(digits) > 0 ? Number(digits) : undefined;
}

export function readNewItem(fields: NewItemFields, menu: readonly MenuGroup[]): NewItemResult {
  const name = tidy(fields.name);
  const price = readPrice(fields.price);
  const typedGroup = tidy(fields.groupName);
  const description = tidy(fields.description);
  const group = menu.find((group) => isSameName(group.name, typedGroup));
  const twin = group?.items.find((item) => isSameName(item.name, name));

  if (name === "" || price === undefined || typedGroup === "" || twin) {
    return {
      ok: false,
      mistakes: {
        ...(name === "" && { name: "Enter the name of the item." }),
        ...(twin && { name: `${twin.name} is already in ${group?.name}.` }),
        ...(price === undefined && { price: "Enter a whole number from 1 to 99,999." }),
        ...(typedGroup === "" && { groupName: "Choose a group, or name a new one." }),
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
