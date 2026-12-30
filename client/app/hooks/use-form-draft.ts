import { useCallback, useEffectEvent, useLayoutEffect, useRef, type RefObject } from "react";

/**
 * Hands over what is in a form when it goes away: closed, another page, a reload, or a phone that drops the tab. Call
 * what it gives back once the form is sent, so it isn't kept after all.
 */
export function useFormDraft(formRef: RefObject<HTMLFormElement | null>, keep: (typed: FormData) => void): () => void {
  const isFinished = useRef(false);
  const keepNow = useEffectEvent((form: HTMLFormElement) => {
    if (!isFinished.current) keep(new FormData(form));
  });

  // A layout effect, because its end still comes in time to read the form.
  useLayoutEffect(() => {
    const form = formRef.current;
    if (!form) return;
    const handleLeave = () => keepNow(form);
    window.addEventListener("pagehide", handleLeave);
    document.addEventListener("visibilitychange", handleLeave);
    return () => {
      window.removeEventListener("pagehide", handleLeave);
      document.removeEventListener("visibilitychange", handleLeave);
      handleLeave();
    };
  }, [formRef]);

  return useCallback(() => {
    isFinished.current = true;
  }, []);
}
