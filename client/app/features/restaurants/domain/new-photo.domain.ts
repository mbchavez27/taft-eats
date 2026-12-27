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
