import { useRef, useState, type ChangeEvent, type Dispatch, type SetStateAction } from "react";
import { LuImagePlus, LuX } from "react-icons/lu";
import Field from "~/components/shared/Field";
import { minPhotoSide, photoTypes, pickPhotos } from "../domain/new-photo.domain";
import type { Photo } from "../domain/restaurant.domain";

/** Which file each address came from, to notice the same one twice, also after the form was closed. */
const fileOf = new Map<string, string>();

type Props = {
  label: string;
  hint: string;
  /** What one is called, such as "menu picture". */
  of: string;
  max: number;
  photos: readonly Photo[];
  mistake?: string;
  onChange: Dispatch<SetStateAction<readonly Photo[]>>;
};

/** A few photos from the phone, with a small look at each. Dropping files on the box works too. */
export default function PhotoPicker({ label, hint, of, max, photos, mistake, onChange }: Props) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [fileMistake, setFileMistake] = useState<string>();

  async function handlePick(event: ChangeEvent<HTMLInputElement>) {
    const input = event.target;
    const files = [...(input.files ?? [])];
    // So the same file can be picked again after removing it.
    input.value = "";
    const seen = new Set(photos.map(({ small }) => fileOf.get(small)));
    const fresh = files.filter((file) => !seen.has(keyOf(file)) && seen.add(keyOf(file)));
    const { taken, mistake: problem } = pickPhotos(fresh, max - photos.length, max);
    const checks = await Promise.all(taken.map(isUsablePhoto));
    const usable = taken.filter((_, index) => checks[index]);

    if (usable.length < taken.length) setFileMistake(`Use a real photo, at least ${minPhotoSide} pixels on each side.`);
    else setFileMistake(problem ?? (fresh.length < files.length ? "You already added that one." : undefined));
    if (usable.length === 0) return;
    // Stays in this browser tab. The backend will make the three sizes.
    const added = usable.map((file) => {
      const url = URL.createObjectURL(file);
      fileOf.set(url, keyOf(file));
      return { small: url, medium: url, large: url };
    });
    onChange((current) => [...current, ...added].slice(0, max));
  }

  function handleRemove(photo: Photo) {
    URL.revokeObjectURL(photo.small);
    fileOf.delete(photo.small);
    setFileMistake(undefined);
    onChange(photos.filter((other) => other !== photo));
    // The button is gone, so continue at the box.
    inputRef.current?.focus();
  }

  return (
    <div>
      <Field label={label} hint={hint} mistake={fileMistake ?? (photos.length === 0 ? mistake : undefined)}>
        {(box) => (
          <div
            className={`relative flex min-h-24 items-center justify-center gap-2.5 rounded-md border border-dashed px-3 text-center font-medium outline-offset-2 outline-primary transition-colors duration-200 has-focus-visible:outline-2 ${box["aria-invalid"] ? "border-2 border-ink" : "border-ink-soft/70"} ${photos.length < max ? "hover:border-primary hover:bg-primary-soft" : "text-ink-soft"}`}
          >
            <LuImagePlus aria-hidden="true" className="size-5 shrink-0 text-primary" />
            {photos.length === 0 ? `Add a ${of}` : photos.length < max ? `Add another ${of}` : `${max} ${of}s added`}
            <input
              {...box}
              ref={inputRef}
              type="file"
              multiple
              accept={photoTypes.join(",")}
              // Not `disabled`, or removing a photo has nowhere to put the keyboard.
              aria-disabled={photos.length >= max}
              onClick={(event) => {
                if (photos.length >= max) event.preventDefault();
              }}
              onChange={(event) => void handlePick(event)}
              className="absolute inset-0 size-full cursor-pointer text-base opacity-0 aria-disabled:cursor-default"
            />
          </div>
        )}
      </Field>
      {photos.length > 0 && (
        <ul aria-label={`Chosen ${of}s`} className="mt-3 grid grid-cols-3 gap-3 sm:grid-cols-5">
          {photos.map((photo, index) => (
            <li key={photo.small} className="relative aspect-4/3 overflow-hidden rounded-md bg-line transition-opacity duration-300 motion-reduce:transition-none starting:opacity-0">
              <img src={photo.small} alt={`Chosen ${index + 1}`} className="size-full object-cover" />
              <button
                type="button"
                aria-label={`Remove ${of} ${index + 1}`}
                onClick={() => handleRemove(photo)}
                className="absolute top-0 right-0 flex size-11 cursor-pointer items-center justify-center rounded-md -outline-offset-4 outline-surface active:opacity-70"
              >
                <span className="flex size-7 items-center justify-center rounded-md bg-black/70 text-surface">
                  <LuX aria-hidden="true" className="size-4" />
                </span>
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

function keyOf({ name, size, lastModified }: File): string {
  return `${name}/${size}/${lastModified}`;
}

/** Opens the file, because any file can be called a photo. */
async function isUsablePhoto(file: File): Promise<boolean> {
  try {
    const picture = await createImageBitmap(file);
    const isLargeEnough = Math.min(picture.width, picture.height) >= minPhotoSide;
    picture.close();
    return isLargeEnough;
  } catch {
    return false;
  }
}
