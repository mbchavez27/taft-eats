import { useFetcher } from "react-router";
import { useIsBrowser } from "~/hooks/use-is-browser";
import type { FormAnswer } from "~/lib/form-answer";
import FormProblem from "./FormProblem";

/** Follows Google's rules for this button: white, their gray outline, and their logo as it is. */
export default function GoogleButton() {
  const fetcher = useFetcher<FormAnswer>();
  const isBrowser = useIsBrowser();

  return (
    <fetcher.Form method="post" action="/sign-in/google" className="space-y-2">
      <button
        type="submit"
        disabled={!isBrowser}
        className="flex min-h-11 w-full cursor-pointer items-center justify-center gap-[10px] rounded-md border border-[#747775] bg-white px-3 py-2 font-medium text-[#1f1f1f] outline-offset-2 outline-primary transition-colors duration-200 hover:bg-[#f2f2f2] active:opacity-70"
      >
        {/* Saved with our site, so Google doesn't learn who opened this page. */}
        <img src="/google.webp" alt="" width={20} height={20} className="size-5 shrink-0" />
        Continue with Google
      </button>
      <FormProblem>{fetcher.data?.problem}</FormProblem>
    </fetcher.Form>
  );
}
