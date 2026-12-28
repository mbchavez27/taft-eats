import { forgetDraft, keepDraft, readDraft } from "~/lib/draft";
import { createTabStore } from "~/lib/tab-store";
import type { NewRestaurantFields } from "../domain/new-restaurant.domain";

type Photos = Pick<NewRestaurantFields, "photos" | "menuPhotos">;
type Words = Omit<NewRestaurantFields, keyof Photos>;

/** By person. Photos are too big to keep through a reload. */
const chosenPhotos = createTabStore<Photos>();

function keyOf(personId: string): string {
  return `restaurant/${personId}`;
}

/** What someone filled in before about a place they didn't add yet. */
export function readRestaurantDraft(personId: string): Readonly<{ words?: Words; photos?: Photos }> {
  return { words: readDraft<Words>(keyOf(personId)), photos: chosenPhotos.get(personId) };
}

export function keepRestaurantDraft(personId: string, { photos, menuPhotos, ...words }: NewRestaurantFields) {
  keepDraft(keyOf(personId), words);
  chosenPhotos.set(personId, { photos, menuPhotos });
}

export function forgetRestaurantDraft(personId: string) {
  forgetDraft(keyOf(personId));
  chosenPhotos.set(personId, undefined);
}
