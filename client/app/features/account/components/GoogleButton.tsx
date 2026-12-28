import { useFetcher } from "react-router";
import BusyIcon from "~/components/shared/BusyIcon";
import FormProblem from "~/components/shared/FormProblem";
import { useIsBrowser } from "~/hooks/use-is-browser";
import { useIsSlow } from "~/hooks/use-is-slow";
import type { FormAnswer } from "~/lib/form-answer";

/** Follows Google's rules for this button: white, their gray outline, and their logo as it is. */
export default function GoogleButton() {
  const fetcher = useFetcher<FormAnswer>();
  const isBrowser = useIsBrowser();
  const isBusy = useIsSlow(fetcher.state !== "idle");

  return (
    <fetcher.Form
      method="post"
      action="/sign-in/google"
      onSubmit={(event) => {
        // A second tap must not send it twice.
        if (fetcher.state !== "idle") event.preventDefault();
      }}
      className="space-y-2"
    >
      <button
        type="submit"
        disabled={!isBrowser}
        className="flex min-h-11 w-full cursor-pointer items-center justify-center gap-[10px] rounded-md border border-[#747775] bg-white px-3 py-2 font-medium text-[#1f1f1f] outline-offset-2 outline-primary transition-colors duration-200 hover:bg-[#f2f2f2] active:opacity-70"
      >
        <BusyIcon isBusy={isBusy} size="size-5">
          {/* Saved with our site, so Google doesn't learn who opened this page. */}
          <img src="/google.webp" alt="" width={20} height={20} className="size-5 shrink-0" />
        </BusyIcon>
        Continue with Google
      </button>
      <FormProblem isBusy={isBusy}>{fetcher.data?.problem}</FormProblem>
    </fetcher.Form>
  );
}
