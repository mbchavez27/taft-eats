import { useCallback, useEffectEvent, useLayoutEffect, useRef, type RefObject } from "react";

type FormDraft = Readonly<{
  formRef: RefObject<HTMLFormElement | null>;
  /** Once it is sent or thrown away, so it isn't kept after all. */
  finish: () => void;
}>;

/** Hands over what is in a form when it goes away: closed, another page, a reload, or a phone that drops the tab. */
export function useFormDraft(keep: (typed: FormData) => void): FormDraft {
  const formRef = useRef<HTMLFormElement>(null);
  const isFinished = useRef(false);
  const keepNow = useEffectEvent((form: HTMLFormElement) => {
    if (!isFinished.current) keep(new FormData(form));
  });
  const finish = useCallback(() => {
    isFinished.current = true;
  }, []);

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
  }, []);

  return { formRef, finish };
}
