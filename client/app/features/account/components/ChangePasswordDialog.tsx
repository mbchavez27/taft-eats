import { useEffect, useEffectEvent, useId } from "react";
import { LuCheck, LuX } from "react-icons/lu";
import BusyIcon from "~/components/shared/BusyIcon";
import { solidButtonStyle, tallSandButtonStyle, tiltIconStyle } from "~/components/shared/button-style";
import FormProblem from "~/components/shared/FormProblem";
import { closeButtonStyle, smallWindowStyle } from "~/components/shared/window-style";
import { useModal } from "~/hooks/use-modal";
import { useServerForm } from "~/hooks/use-server-form";
import { readBox } from "~/lib/read-box";
import { findNewPasswordMistakes, minPasswordLength } from "../domain/credentials.domain";
import PasswordField from "./PasswordField";

type Props = {
  email: string;
  onChanged: () => void;
  onClose: () => void;
};

/** A click outside doesn't close it, because people are typing. */
export default function ChangePasswordDialog({ email, onChanged, onClose }: Props) {
  const titleId = useId();
  const { dialogRef, close } = useModal();
  const { formRef, mistakes, problem, isBusy, isDone, handleSubmit } = useServerForm("/account/password", (typed) =>
    findNewPasswordMistakes({ current: readBox(typed, "current"), next: readBox(typed, "next") }),
  );
  const finish = useEffectEvent(() => {
    onChanged();
    close();
  });

  useEffect(() => {
    if (isDone) finish();
  }, [isDone]);

  return (
    <dialog ref={dialogRef} aria-labelledby={titleId} onClose={onClose} className={`max-w-md ${smallWindowStyle}`}>
      <div className="flex items-start justify-between gap-4">
        <h2 id={titleId} className="min-w-0 text-xl font-bold tracking-tight md:text-[1.375rem]">
          Change password
        </h2>
        <button type="button" aria-label="Close" onClick={close} className={closeButtonStyle}>
          <LuX aria-hidden="true" className="size-6" />
        </button>
      </div>
      <p className="mt-1 text-pretty text-ink-soft">This signs you out on your other devices.</p>
      <form ref={formRef} noValidate method="post" onSubmit={handleSubmit} className="mt-4 space-y-5">
        {/* Tells password managers whose password this is. */}
        <input type="text" name="username" autoComplete="username" defaultValue={email} readOnly hidden />
        <PasswordField label="Current password" name="current" kind="current-password" mistake={mistakes.current} />
        <PasswordField label="New password" name="next" kind="new-password" hint={`At least ${minPasswordLength} characters`} mistake={mistakes.next} />
        <FormProblem isBusy={isBusy}>{problem}</FormProblem>
        <div className="flex flex-wrap gap-3">
          <button type="submit" className={`cursor-pointer ${solidButtonStyle}`}>
            <BusyIcon isBusy={isBusy}>
              <LuCheck aria-hidden="true" className={tiltIconStyle} />
            </BusyIcon>
            Save
          </button>
          <button type="button" onClick={close} className={`cursor-pointer ${tallSandButtonStyle}`}>
            Cancel
          </button>
        </div>
      </form>
    </dialog>
  );
}
