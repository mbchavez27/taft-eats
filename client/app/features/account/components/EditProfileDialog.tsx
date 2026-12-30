import { useEffect, useId } from "react";
import { LuCheck, LuX } from "react-icons/lu";
import { boxStyle } from "~/components/shared/box-style";
import BusyIcon from "~/components/shared/BusyIcon";
import { solidButtonStyle, tallSandButtonStyle, tiltIconStyle } from "~/components/shared/button-style";
import Field from "~/components/shared/Field";
import FormProblem from "~/components/shared/FormProblem";
import { closeButtonStyle, smallWindowStyle } from "~/components/shared/window-style";
import { useModal } from "~/hooks/use-modal";
import { useServerForm } from "~/hooks/use-server-form";
import { readBox } from "~/lib/read-box";
import { findProfileMistakes, maxBioLength, maxNameLength } from "../domain/profile.domain";
import type { Account } from "../hooks/use-account";

type Props = {
  account: Account;
  onClose: () => void;
};

/** The name and a few words about someone. A click outside doesn't close it, because people are typing. */
export default function EditProfileDialog({ account, onClose }: Props) {
  const titleId = useId();
  const { dialogRef, close } = useModal();
  const { formRef, mistakes, problem, isBusy, isDone, handleSubmit } = useServerForm("/account", (typed) =>
    findProfileMistakes({ name: readBox(typed, "name"), bio: readBox(typed, "bio") }),
  );

  useEffect(() => {
    if (isDone) close();
  }, [isDone, close]);

  return (
    <dialog ref={dialogRef} aria-labelledby={titleId} onClose={onClose} className={`max-w-md ${smallWindowStyle}`}>
      <div className="flex items-start justify-between gap-4">
        <h2 id={titleId} className="min-w-0 text-xl font-bold tracking-tight md:text-[1.375rem]">
          Edit profile
        </h2>
        <button type="button" aria-label="Close" onClick={close} className={closeButtonStyle}>
          <LuX aria-hidden="true" className="size-6" />
        </button>
      </div>
      <form ref={formRef} noValidate method="post" onSubmit={handleSubmit} className="mt-4 space-y-5">
        <Field label="Name" hint="Shown on your reviews" mistake={mistakes.name}>
          {(box) => (
            <input {...box} name="name" autoComplete="name" defaultValue={account.name} maxLength={maxNameLength} className={`h-11 ${boxStyle}`} />
          )}
        </Field>
        <Field label="Bio" hint={`Optional, ${maxBioLength} characters at most`} mistake={mistakes.bio}>
          {(box) => (
            <textarea {...box} name="bio" rows={3} defaultValue={account.bio} maxLength={maxBioLength} className={`min-h-20 resize-y py-2.5 ${boxStyle}`} />
          )}
        </Field>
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
