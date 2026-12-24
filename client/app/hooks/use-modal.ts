import { useLayoutEffect, useRef } from "react";

/** For a window that opens as soon as it is there. The browser keeps the keyboard inside and closes it on Escape. */
export function useModal() {
  const dialogRef = useRef<HTMLDialogElement>(null);

  useLayoutEffect(() => {
    if (!dialogRef.current?.open) dialogRef.current?.showModal();
  }, []);

  return dialogRef;
}
