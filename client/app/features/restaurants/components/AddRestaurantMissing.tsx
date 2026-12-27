import { useId } from "react";
import { tallSandButtonStyle } from "~/components/shared/button-style";
import { smallWindowStyle } from "~/components/shared/window-style";
import { useModal } from "~/hooks/use-modal";

type Props = { onClose: () => void };

/** Takes the place of the form when a bad connection keeps it from loading. */
export default function AddRestaurantMissing({ onClose }: Props) {
  const titleId = useId();
  const { dialogRef, close } = useModal();

  return (
    <dialog ref={dialogRef} aria-labelledby={titleId} onClose={onClose} className={`max-w-sm ${smallWindowStyle}`}>
      <h2 id={titleId} className="text-xl font-bold tracking-tight">
        The form couldn't load
      </h2>
      <p className="mt-1 text-ink-soft">Check your connection, reload the page and try again.</p>
      <button type="button" onClick={close} className={`mt-5 cursor-pointer ${tallSandButtonStyle}`}>
        Close
      </button>
    </dialog>
  );
}
