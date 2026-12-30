import { forgetDraft, keepDraft, readDraft } from "~/lib/draft";
import type { NewRestaurantFields } from "../domain/new-restaurant.domain";
import { forgetPickedPhotos } from "./use-picked-photos";

type Words = Omit<NewRestaurantFields, "photos" | "menuPhotos">;

function keyOf(personId: string): string {
  return `restaurant/${personId}`;
}

/** The names of the two lists of photos, which are kept by themselves. */
export function photoListsOf(personId: string) {
  return { photos: `photos/${personId}`, menuPhotos: `menu-photos/${personId}` };
}

/** What someone filled in before about a place they didn't add yet. */
export function readRestaurantDraft(personId: string): Words | undefined {
  return readDraft<Words>(keyOf(personId));
}

export function keepRestaurantDraft(personId: string, words: Words) {
  keepDraft(keyOf(personId), words);
}

export function forgetRestaurantDraft(personId: string) {
  forgetDraft(keyOf(personId));
  Object.values(photoListsOf(personId)).forEach(forgetPickedPhotos);
}
