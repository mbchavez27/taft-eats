import { useId, type MouseEvent } from "react";
import { LuArrowRight, LuX } from "react-icons/lu";
import { useLocation } from "react-router";
import { arrowIconStyle, solidButtonStyle } from "~/components/shared/button-style";
import PageLink from "~/components/shared/PageLink";
import { closeButtonStyle, smallWindowStyle } from "~/components/shared/window-style";
import { useModal } from "~/hooks/use-modal";
import type { Errand } from "../domain/errand.domain";

type Props = {
  title: string;
  /** Why it is worth it, in one short sentence. */
  reason: string;
  /** What opens by itself once they are signed in and back here. */
  errand: Omit<Errand, "visit">;
  onClose: () => void;
};

/** Asks someone to sign in, only once they want to do something that needs it. */
export default function SignInDialog({ title, reason, errand, onClose }: Props) {
  const titleId = useId();
  const { dialogRef, close } = useModal();
  const { key } = useLocation();
  const state = { errand: { ...errand, visit: key } satisfies Errand };

  function handleClick(event: MouseEvent<HTMLDialogElement>) {
    if (event.target === event.currentTarget) close();
    // A link was chosen. Tapping the other one too, while the page loads, would add a page to the way back.
    else if (event.defaultPrevented) event.currentTarget.inert = true;
  }

  return (
    // The click closes it from outside. Keyboards have Escape and the close button.
    // eslint-disable-next-line jsx-a11y/click-events-have-key-events, jsx-a11y/no-noninteractive-element-interactions
    <dialog ref={dialogRef} aria-labelledby={titleId} onClick={handleClick} onClose={onClose} className={`max-w-sm ${smallWindowStyle}`}>
      <div className="flex items-start justify-between gap-4">
        <h2 id={titleId} className="min-w-0 text-xl font-bold tracking-tight text-pretty md:text-[1.375rem]">
          {title}
        </h2>
        <button type="button" aria-label="Close" onClick={close} className={closeButtonStyle}>
          <LuX aria-hidden="true" className="size-6" />
        </button>
      </div>
      <p className="mt-1 text-pretty text-ink-soft">{reason}</p>
      <PageLink to="/sign-in" viewTransition state={state} className={`mt-6 w-full ${solidButtonStyle}`}>
        Sign in
        <LuArrowRight aria-hidden="true" className={arrowIconStyle} />
      </PageLink>
      <PageLink
        to="/sign-up"
        viewTransition
        state={state}
        className="mt-1 flex min-h-11 items-center justify-center rounded-md font-medium text-primary outline-primary transition-colors hover:bg-primary-soft active:opacity-70"
      >
        Sign up
      </PageLink>
    </dialog>
  );
}
