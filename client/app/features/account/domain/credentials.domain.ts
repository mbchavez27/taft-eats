import { tidyLine } from "./profile.domain";

type SignUpFields = Readonly<{ name: string; email: string; password: string }>;
type SignInFields = Omit<SignUpFields, "name">;

/** What to fix, in words, by box. */
export type SignUpMistakes = Readonly<Partial<Record<keyof SignUpFields, string>>>;
export type SignInMistakes = Omit<SignUpMistakes, "name">;

// Neither result has the password, so nothing after the form can keep or show it by accident.
type SignUpResult = Readonly<{ ok: true; name: string; email: string }> | Readonly<{ ok: false; mistakes: SignUpMistakes }>;
type SignInResult = Readonly<{ ok: true; email: string }> | Readonly<{ ok: false; mistakes: SignInMistakes }>;

export const minPasswordLength = 8;

/** Only catches slips while typing. Whether an address works shows once an email arrives there. */
function emailMistake(email: string): string | undefined {
  if (email === "") return "Enter your email.";
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) ? undefined : "Enter a full email, such as ana@gmail.com.";
}

export function readSignUp(fields: SignUpFields): SignUpResult {
  const name = tidyLine(fields.name);
  const email = fields.email.trim();
  const wrongEmail = emailMistake(email);
  const isTooShort = fields.password.length < minPasswordLength;

  if (name === "" || wrongEmail || isTooShort) {
    return {
      ok: false,
      mistakes: {
        ...(name === "" && { name: "Enter your name." }),
        ...(wrongEmail && { email: wrongEmail }),
        ...(isTooShort && { password: `Use at least ${minPasswordLength} characters.` }),
      },
    };
  }
  return { ok: true, name, email };
}

export function readSignIn(fields: SignInFields): SignInResult {
  const email = fields.email.trim();
  const wrongEmail = emailMistake(email);

  if (wrongEmail || fields.password === "") {
    return {
      ok: false,
      mistakes: {
        ...(wrongEmail && { email: wrongEmail }),
        ...(fields.password === "" && { password: "Enter your password." }),
      },
    };
  }
  return { ok: true, email };
}

/** Stands in for the saved name until there is a backend. */
export function nameFromEmail(email: string): string {
  return email.slice(0, email.indexOf("@"));
}
