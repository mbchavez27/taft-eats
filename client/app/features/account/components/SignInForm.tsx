import { useState, type SubmitEvent } from "react";
import { LuArrowRight } from "react-icons/lu";
import { boxStyle } from "~/components/shared/box-style";
import { arrowIconStyle, solidButtonStyle } from "~/components/shared/button-style";
import Field from "~/components/shared/Field";
import { useIsBrowser } from "~/hooks/use-is-browser";
import { readBox } from "~/lib/read-box";
import { nameFromEmail, readSignIn, type SignInMistakes } from "../domain/credentials.domain";
import { schoolBadge } from "../domain/school.domain";
import { useSignIn } from "../hooks/use-sign-in";
import PasswordField from "./PasswordField";

/** For people who have an account with an email and password. */
export default function SignInForm() {
  const signIn = useSignIn();
  const isBrowser = useIsBrowser();
  const [mistakes, setMistakes] = useState<SignInMistakes>({});

  function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const typed = new FormData(form);
    const result = readSignIn({ email: readBox(typed, "email"), password: readBox(typed, "password") });
    if (result.ok) return signIn({ name: nameFromEmail(result.email), email: result.email, method: "Email", school: schoolBadge(result.email) });

    setMistakes(result.mistakes);
    form.querySelector<HTMLElement>(`[name="${result.mistakes.email ? "email" : "password"}"]`)?.focus();
  }

  return (
    // `post` keeps the password out of the web address, whatever happens to our own code.
    <form noValidate method="post" onSubmit={handleSubmit} className="space-y-5">
      <Field label="Email" mistake={mistakes.email}>
        {(box) => <input {...box} name="email" type="email" autoComplete="username" maxLength={254} className={`h-11 ${boxStyle}`} />}
      </Field>
      <PasswordField kind="current-password" mistake={mistakes.password} />
      {/* Off until our code runs, or the browser would send the password itself. */}
      <button type="submit" disabled={!isBrowser} className={`w-full cursor-pointer ${solidButtonStyle}`}>
        Sign in
        <LuArrowRight aria-hidden="true" className={arrowIconStyle} />
      </button>
    </form>
  );
}
