import { useState, type SubmitEvent } from "react";
import { LuUserRoundPlus } from "react-icons/lu";
import { boxStyle } from "~/components/shared/box-style";
import { solidButtonStyle, tiltIconStyle } from "~/components/shared/button-style";
import Field from "~/components/shared/Field";
import { useIsBrowser } from "~/hooks/use-is-browser";
import { readBox } from "~/lib/read-box";
import { minPasswordLength, readSignUp, type SignUpMistakes } from "../domain/credentials.domain";
import { maxNameLength } from "../domain/profile.domain";
import { schoolBadge } from "../domain/school.domain";
import { useSignIn } from "../hooks/use-sign-in";
import PasswordField from "./PasswordField";

/** A new account with any email, for people from every school. */
export default function SignUpForm() {
  const signIn = useSignIn();
  const isBrowser = useIsBrowser();
  const [mistakes, setMistakes] = useState<SignUpMistakes>({});

  function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const typed = new FormData(form);
    const result = readSignUp({
      name: readBox(typed, "name"),
      email: readBox(typed, "email"),
      password: readBox(typed, "password"),
    });
    if (result.ok) return signIn({ name: result.name, email: result.email, method: "Email", school: schoolBadge(result.email) });

    setMistakes(result.mistakes);
    const { name, email } = result.mistakes;
    form.querySelector<HTMLElement>(`[name="${name ? "name" : email ? "email" : "password"}"]`)?.focus();
  }

  return (
    // `post` keeps the password out of the web address, whatever happens to our own code.
    <form noValidate method="post" onSubmit={handleSubmit} className="space-y-5">
      <Field label="Name" hint="Shown on your reviews" mistake={mistakes.name}>
        {(box) => <input {...box} name="name" autoComplete="name" maxLength={maxNameLength} className={`h-11 ${boxStyle}`} />}
      </Field>
      <Field label="Email" mistake={mistakes.email}>
        {(box) => <input {...box} name="email" type="email" autoComplete="email" maxLength={254} className={`h-11 ${boxStyle}`} />}
      </Field>
      <PasswordField kind="new-password" hint={`At least ${minPasswordLength} characters`} mistake={mistakes.password} />
      {/* Off until our code runs, or the browser would send the password itself. */}
      <button type="submit" disabled={!isBrowser} className={`w-full cursor-pointer ${solidButtonStyle}`}>
        <LuUserRoundPlus aria-hidden="true" className={tiltIconStyle} />
        Sign up
      </button>
    </form>
  );
}
