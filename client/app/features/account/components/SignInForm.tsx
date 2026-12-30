import { LuArrowRight } from "react-icons/lu";
import { boxStyle } from "~/components/shared/box-style";
import BusyIcon from "~/components/shared/BusyIcon";
import { arrowIconStyle, solidButtonStyle } from "~/components/shared/button-style";
import Field from "~/components/shared/Field";
import FormProblem from "~/components/shared/FormProblem";
import { useIsBrowser } from "~/hooks/use-is-browser";
import { useServerForm } from "~/hooks/use-server-form";
import { readBox } from "~/lib/read-box";
import { findSignInMistakes } from "../domain/credentials.domain";
import PasswordField from "./PasswordField";

/** For people who have an account with an email and password. `AuthPage` goes on once they are in. */
export default function SignInForm() {
  const isBrowser = useIsBrowser();
  const { formRef, mistakes, problem, isBusy, handleSubmit } = useServerForm("/sign-in", (typed) =>
    findSignInMistakes({ email: readBox(typed, "email"), password: readBox(typed, "password") }),
  );

  return (
    // `post` keeps the password out of the web address, whatever happens to our own code.
    <form ref={formRef} noValidate method="post" onSubmit={handleSubmit} className="space-y-5">
      <Field label="Email" mistake={mistakes.email}>
        {(box) => <input {...box} name="email" type="email" autoComplete="username" maxLength={254} className={`h-11 ${boxStyle}`} />}
      </Field>
      <PasswordField kind="current-password" mistake={mistakes.password} />
      <FormProblem isBusy={isBusy}>{problem}</FormProblem>
      {/* Off until our code runs, which shows what to fix. */}
      <button type="submit" disabled={!isBrowser} className={`w-full cursor-pointer ${solidButtonStyle}`}>
        Sign in
        <BusyIcon isBusy={isBusy}>
          <LuArrowRight aria-hidden="true" className={arrowIconStyle} />
        </BusyIcon>
      </button>
    </form>
  );
}
