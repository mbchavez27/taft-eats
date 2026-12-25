import { useCallback, useEffect, useLayoutEffect, useRef, type RefObject } from "react";

type Dialog = Readonly<{
  dialogRef: RefObject<HTMLDialogElement | null>;
  open: () => void;
  /** Lets the window leave first. Escape does the same. */
  close: () => void;
}>;

/** A window that animates on its way out too. The browser keeps the keyboard inside and closes it on Escape. */
export function useDialog(): Dialog {
  const dialogRef = useRef<HTMLDialogElement>(null);

  const open = useCallback(() => {
    if (!dialogRef.current?.open) dialogRef.current?.showModal();
  }, []);
  const close = useCallback(() => {
    if (dialogRef.current) void leave(dialogRef.current);
  }, []);

  useEffect(() => {
    const dialog = dialogRef.current;
    function handleCancel(event: Event) {
      if (event.target !== dialog) return;
      event.preventDefault();
      close();
    }
    dialog?.addEventListener("cancel", handleCancel);
    return () => dialog?.removeEventListener("cancel", handleCancel);
  }, [close]);

  return { dialogRef, open, close };
}

/** For a window that opens as soon as it is there. */
export function useModal(): Omit<Dialog, "open"> {
  const { dialogRef, open, close } = useDialog();
  useLayoutEffect(open, [open]);
  return { dialogRef, close };
}

/**
 * A closed window is gone at once in Safari, and React removes ours right after. So it only closes
 * once `data-closing` has played. With reduced motion there is nothing to wait for.
 */
async function leave(dialog: HTMLDialogElement) {
  if (!dialog.open || dialog.dataset.closing !== undefined) return;
  dialog.dataset.closing = "";
  // On its way out, nothing in it should react to a second tap.
  dialog.inert = true;
  await Promise.allSettled(dialog.getAnimations().map((animation) => animation.finished));
  delete dialog.dataset.closing;
  dialog.inert = false;
  dialog.close();
}
