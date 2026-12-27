import { useId, useState, type SubmitEvent } from "react";
import { LuCheck, LuX } from "react-icons/lu";
import { boxStyle } from "~/components/shared/box-style";
import { solidButtonStyle, tallSandButtonStyle, tiltIconStyle } from "~/components/shared/button-style";
import Field from "~/components/shared/Field";
import { closeButtonStyle, smallWindowStyle } from "~/components/shared/window-style";
import { useModal } from "~/hooks/use-modal";
import { readBox } from "~/lib/read-box";
import { maxBioLength, maxNameLength, readProfile, type ProfileMistakes } from "../domain/profile.domain";
import type { Account } from "../hooks/use-account";

type Props = {
  account: Account;
  onSave: (name: string, bio: string | undefined) => void;
  onClose: () => void;
};

/** The name and a few words about someone. A click outside doesn't close it, because people are typing. */
export default function EditProfileDialog({ account, onSave, onClose }: Props) {
  const titleId = useId();
  const { dialogRef, close } = useModal();
  const [mistakes, setMistakes] = useState<ProfileMistakes>({});

  function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const typed = new FormData(form);
    const result = readProfile({ name: readBox(typed, "name"), bio: readBox(typed, "bio") });
    if (result.ok) {
      onSave(result.name, result.bio);
      close();
      return;
    }
    setMistakes(result.mistakes);
    form.querySelector<HTMLElement>(`[name="${result.mistakes.name ? "name" : "bio"}"]`)?.focus();
  }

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
      <form noValidate onSubmit={handleSubmit} className="mt-4 space-y-5">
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
        <div className="flex flex-wrap gap-3">
          <button type="submit" className={`cursor-pointer ${solidButtonStyle}`}>
            <LuCheck aria-hidden="true" className={tiltIconStyle} />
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
