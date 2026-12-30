import { LuUserRoundPlus } from "react-icons/lu";
import { boxStyle } from "~/components/shared/box-style";
import BusyIcon from "~/components/shared/BusyIcon";
import { solidButtonStyle, tiltIconStyle } from "~/components/shared/button-style";
import Field from "~/components/shared/Field";
import FormProblem from "~/components/shared/FormProblem";
import { useIsBrowser } from "~/hooks/use-is-browser";
import { useServerForm } from "~/hooks/use-server-form";
import { readBox } from "~/lib/read-box";
import { findSignUpMistakes, minPasswordLength } from "../domain/credentials.domain";
import { maxNameLength } from "../domain/profile.domain";
import PasswordField from "./PasswordField";

/** A new account with any email, for people from every school. `AuthPage` goes on once they are in. */
export default function SignUpForm() {
  const isBrowser = useIsBrowser();
  const { formRef, mistakes, problem, isBusy, handleSubmit } = useServerForm("/sign-up", (typed) =>
    findSignUpMistakes({ name: readBox(typed, "name"), email: readBox(typed, "email"), password: readBox(typed, "password") }),
  );

  return (
    // `post` keeps the password out of the web address, whatever happens to our own code.
    <form ref={formRef} noValidate method="post" onSubmit={handleSubmit} className="space-y-5">
      <Field label="Name" hint="Shown on your reviews" mistake={mistakes.name}>
        {(box) => <input {...box} name="name" autoComplete="name" maxLength={maxNameLength} className={`h-11 ${boxStyle}`} />}
      </Field>
      <Field label="Email" mistake={mistakes.email}>
        {(box) => <input {...box} name="email" type="email" autoComplete="email" maxLength={254} className={`h-11 ${boxStyle}`} />}
      </Field>
      <PasswordField kind="new-password" hint={`At least ${minPasswordLength} characters`} mistake={mistakes.password} />
      <FormProblem isBusy={isBusy}>{problem}</FormProblem>
      {/* Off until our code runs, which shows what to fix. */}
      <button type="submit" disabled={!isBrowser} className={`w-full cursor-pointer ${solidButtonStyle}`}>
        <BusyIcon isBusy={isBusy}>
          <LuUserRoundPlus aria-hidden="true" className={tiltIconStyle} />
        </BusyIcon>
        Sign up
      </button>
    </form>
  );
}
