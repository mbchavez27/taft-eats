import { useEffect, useRef, useState, type RefObject, type SubmitEvent } from "react";
import { useFetcher } from "react-router";
import type { FormAnswer, FormMistakes } from "~/lib/form-answer";
import { useIsSlow } from "./use-is-slow";

type ServerForm = Readonly<{
  formRef: RefObject<HTMLFormElement | null>;
  mistakes: FormMistakes;
  problem: string | undefined;
  /** The answer takes longer than a moment. */
  isBusy: boolean;
  /** Once it is saved and the page shows it. */
  isDone: boolean;
  handleSubmit: (event: SubmitEvent<HTMLFormElement>) => void;
  /** Takes away what was wrong with a box, for one that is surely right after any change. */
  forgive: (name: string) => void;
}>;

/** Checks a form right away, then sends it to one of our routes, which has the last word. */
export function useServerForm(address: string, findMistakes: (typed: FormData) => FormMistakes): ServerForm {
  const fetcher = useFetcher<FormAnswer>();
  const formRef = useRef<HTMLFormElement>(null);
  /** Found here, so nothing was sent. */
  const [found, setFound] = useState<FormMistakes>();
  const [forgiven, setForgiven] = useState<readonly string[]>([]);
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
    setForgiven([]);
    setFound(isFine ? undefined : mistakes);
    if (isFine) void fetcher.submit(form, { method: "post", action: address });
    else focusFirst(form, mistakes);
  }

  return {
    formRef,
    mistakes: Object.fromEntries(Object.entries(answer?.mistakes ?? {}).filter(([name]) => !forgiven.includes(name))),
    problem: answer?.problem,
    isBusy,
    isDone: fetcher.state === "idle" && answer?.isDone === true,
    handleSubmit,
    forgive: (name) => setForgiven([...forgiven, name]),
  };
}

function focusFirst(form: HTMLFormElement | null, mistakes: FormMistakes) {
  const boxes = [...(form?.querySelectorAll<HTMLInputElement | HTMLTextAreaElement>("[name]") ?? [])];
  const box = boxes.find(({ name }) => name in mistakes);
  // A dropdown of ours keeps its answer in a hidden box beside it.
  const target = box?.type === "hidden" ? box.parentElement?.querySelector("select") : box;
  target?.focus();
}
