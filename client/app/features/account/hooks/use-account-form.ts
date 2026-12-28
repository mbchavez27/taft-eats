import { useEffect, useRef, useState, type RefObject, type SubmitEvent } from "react";
import { useFetcher } from "react-router";
import { useIsSlow } from "~/hooks/use-is-slow";
import type { FormAnswer, FormMistakes } from "~/lib/form-answer";

type AccountForm = Readonly<{
  formRef: RefObject<HTMLFormElement | null>;
  mistakes: FormMistakes;
  problem: string | undefined;
  /** The answer takes longer than a moment. */
  isBusy: boolean;
  /** Once it is saved and the page shows it. */
  isDone: boolean;
  handleSubmit: (event: SubmitEvent<HTMLFormElement>) => void;
}>;

/** Checks a form right away, then sends it to one of our routes, which has the last word. */
export function useAccountForm(address: string, findMistakes: (typed: FormData) => FormMistakes): AccountForm {
  const fetcher = useFetcher<FormAnswer>();
  const formRef = useRef<HTMLFormElement>(null);
  /** Found here, so nothing was sent. */
  const [found, setFound] = useState<FormMistakes>();
  const answer = found ? { mistakes: found } : fetcher.data;
  const isBusy = useIsSlow(fetcher.state !== "idle");
  const refused = fetcher.data?.mistakes;

  useEffect(() => {
    if (refused) focusFirst(formRef.current, refused);
  }, [refused]);

  function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    // A second tap must not send it twice. After a mistake they can try again at once, also while the page still loads.
    if (fetcher.state === "submitting" || fetcher.data?.isDone) return;
    const form = event.currentTarget;
    const mistakes = findMistakes(new FormData(form));
    const isFine = Object.keys(mistakes).length === 0;
    setFound(isFine ? undefined : mistakes);
    if (isFine) void fetcher.submit(form, { method: "post", action: address });
    else focusFirst(form, mistakes);
  }

  return {
    formRef,
    mistakes: answer?.mistakes ?? {},
    problem: answer?.problem,
    isBusy,
    isDone: fetcher.state === "idle" && answer?.isDone === true,
    handleSubmit,
  };
}

function focusFirst(form: HTMLFormElement | null, mistakes: FormMistakes) {
  const boxes = [...(form?.querySelectorAll<HTMLElement>("[name]") ?? [])];
  boxes.find((box) => (box.getAttribute("name") ?? "") in mistakes)?.focus();
}
