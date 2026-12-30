import type { Photo } from "./restaurant.domain";

/** iPhones turn their own format into JPEG when a form only takes these. */
export const photoTypes = ["image/jpeg", "image/png", "image/webp"] as const;

const maxPhotoMb = 10;

/** Smaller than this, nobody can see the food or read the menu. */
export const minPhotoSide = 300;

type PickedFile = Pick<File, "type" | "size">;

/** The files that can be used, and what is wrong with the others. Takes as many as there is room for. */
export function pickPhotos<T extends PickedFile>(files: readonly T[], room: number, max: number): Readonly<{ taken: readonly T[]; mistake?: string }> {
  const right = files.filter(({ type }) => photoTypes.some((allowed) => allowed === type));
  const small = right.filter(({ size }) => size <= maxPhotoMb * 1024 * 1024);
  const taken = small.slice(0, room);
  if (right.length < files.length) return { taken, mistake: "Only JPEG, PNG and WebP photos work." };
  if (small.length < right.length) return { taken, mistake: `A photo can be up to ${maxPhotoMb} MB.` };
  if (taken.length < small.length) return { taken, mistake: `Only ${max} photos fit.` };
  return { taken };
}

/** A photo someone chose, before the place it belongs to is added. */
export type PickedPhoto = Readonly<{
  /** Notices the same file twice. */
  key: string;
  /** What to show of it. */
  url: string;
  /** Once our server has it. */
  id?: string;
  /** Why it wasn't saved, in words. */
  problem?: string;
}>;

/** The addresses of a photo that our server has. */
export function photoOf(id: string): Photo {
  return { small: `/photos/${id}/small`, medium: `/photos/${id}/medium`, large: `/photos/${id}/large` };
}

/** The ids of the photos. Every one has to be on our server before the place can be. */
export function readPickedPhotos(picked: readonly PickedPhoto[], missing: string): Readonly<{ photos: readonly string[]; mistake?: string }> {
  const photos = picked.flatMap(({ id, problem }) => (id !== undefined && problem === undefined ? [id] : []));
  if (picked.length === 0) return { photos, mistake: missing };
  if (picked.some(({ problem }) => problem !== undefined)) return { photos, mistake: "One photo wasn't saved. Try it again, or remove it." };
  if (photos.length < picked.length) return { photos, mistake: "Your photos are still being saved. Wait a moment, then try again." };
  return { photos };
}
