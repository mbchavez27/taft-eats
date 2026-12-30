import { useRef, useState, type ChangeEvent } from "react";
import { LuImagePlus } from "react-icons/lu";
import Field from "~/components/shared/Field";
import { minPhotoSide, photoTypes, pickPhotos, type PickedPhoto } from "../domain/new-photo.domain";
import { keyOf, type PickedPhotos } from "../hooks/use-picked-photos";
import PhotoTile from "./PhotoTile";

type Props = {
  label: string;
  hint: string;
  /** What one is called, such as "menu picture". */
  of: string;
  max: number;
  picked: PickedPhotos;
  mistake?: string;
};

/** A few photos from the phone, with a small look at each. Every one is saved right away. Dropping files on the box works too. */
export default function PhotoPicker({ label, hint, of, max, picked, mistake }: Props) {
  const { photos, add, retry, remove, reportMissing } = picked;
  const inputRef = useRef<HTMLInputElement>(null);
  const [fileMistake, setFileMistake] = useState<string>();
  const problem = photos.find((photo) => photo.problem !== undefined)?.problem;
  const isSaving = photos.some((photo) => photo.id === undefined && photo.problem === undefined);

  async function handlePick(event: ChangeEvent<HTMLInputElement>) {
    const input = event.target;
    const files = [...(input.files ?? [])];
    // So the same file can be picked again after removing it.
    input.value = "";
    const seen = new Set(photos.map(({ key }) => key));
    const fresh = files.filter((file) => !seen.has(keyOf(file)) && seen.add(keyOf(file)));
    const { taken, mistake: wrong } = pickPhotos(fresh, max - photos.length, max);
    const checks = await Promise.all(taken.map(isUsablePhoto));
    const usable = taken.filter((_, index) => checks[index]);

    if (usable.length < taken.length) setFileMistake(`Use a real photo, at least ${minPhotoSide} pixels on each side.`);
    else setFileMistake(wrong ?? (fresh.length < files.length ? "You already added that one." : undefined));
    add(usable);
  }

  function handleRemove(photo: PickedPhoto) {
    setFileMistake(undefined);
    remove(photo);
    // The button is gone, so continue at the box.
    inputRef.current?.focus();
  }

  return (
    <div>
      <Field label={label} hint={hint} mistake={fileMistake ?? problem ?? (photos.length === 0 || isSaving ? mistake : undefined)}>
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
      {/* Always there, so screen readers notice when it gets words. */}
      <p role="status" className="sr-only">
        {isSaving ? `Saving your ${of}s` : photos.length > 0 && !problem ? `Your ${of}s are saved` : ""}
      </p>
      {photos.length > 0 && (
        <ul aria-label={`Chosen ${of}s`} className="mt-3 grid grid-cols-3 gap-3 sm:grid-cols-5">
          {photos.map((photo, index) => (
            <PhotoTile
              key={photo.url}
              photo={photo}
              name={`${of} ${index + 1}`}
              alt={`Chosen ${index + 1}`}
              onRetry={retry(photo)}
              onRemove={() => handleRemove(photo)}
              onMissing={() => reportMissing(photo)}
            />
          ))}
        </ul>
      )}
    </div>
  );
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
