import { LuLoaderCircle, LuRotateCw, LuX } from "react-icons/lu";
import { useIsSlow } from "~/hooks/use-is-slow";
import type { PickedPhoto } from "../domain/new-photo.domain";

type Props = {
  photo: PickedPhoto;
  /** Such as "menu picture 2". */
  name: string;
  alt: string;
  /** Absent when only picking the file again helps. */
  onRetry?: () => void;
  onRemove: () => void;
  /** When our server doesn't have it anymore. */
  onMissing: () => void;
};

/** A small look at a photo someone chose, and whether it is saved. */
export default function PhotoTile({ photo, name, alt, onRetry, onRemove, onMissing }: Props) {
  const isFailed = photo.problem !== undefined;
  const isSlow = useIsSlow(photo.id === undefined && !isFailed);

  return (
    <li className="relative aspect-4/3 overflow-hidden rounded-md bg-line transition-opacity duration-300 motion-reduce:transition-none starting:opacity-0">
      <img
        src={photo.url}
        alt={alt}
        onError={() => {
          if (photo.id !== undefined && !isFailed) onMissing();
        }}
        className="size-full object-cover"
      />
      {isSlow && (
        <span aria-hidden="true" className="absolute inset-0 flex items-center justify-center bg-black/50 text-surface">
          <LuLoaderCircle className="size-6 motion-safe:animate-spin" />
        </span>
      )}
      {isFailed && onRetry && (
        <button
          type="button"
          aria-label={`Try ${name} again`}
          onClick={onRetry}
          className="absolute inset-0 flex cursor-pointer items-end justify-center gap-1.5 rounded-md pb-2 bg-black/70 text-sm font-medium text-surface -outline-offset-4 outline-surface active:opacity-70"
        >
          <LuRotateCw aria-hidden="true" className="mb-0.5 size-4" />
          Try again
        </button>
      )}
      {isFailed && !onRetry && <span aria-hidden="true" className="absolute inset-0 bg-black/70" />}
      <button
        type="button"
        aria-label={`Remove ${name}`}
        onClick={onRemove}
        className="absolute top-0 right-0 flex size-11 cursor-pointer items-center justify-center rounded-md -outline-offset-4 outline-surface active:opacity-70"
      >
        <span className="flex size-7 items-center justify-center rounded-md bg-black/70 text-surface">
          <LuX aria-hidden="true" className="size-4" />
        </span>
      </button>
    </li>
  );
}
