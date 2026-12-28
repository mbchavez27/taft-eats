import { tidyLine } from "./profile.domain";

type SignUpFields = Readonly<{ name: string; email: string; password: string }>;
type SignInFields = Omit<SignUpFields, "name">;
type NewPasswordFields = Readonly<{ current: string; next: string }>;

export const minPasswordLength = 10;

/** Only catches slips while typing. Whether an address works shows once an email arrives there. */
function emailMistake(typed: string): string | undefined {
  const email = typed.trim();
  if (email === "") return "Enter your email.";
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) ? undefined : "Enter a full email, such as ana@gmail.com.";
}

function newPasswordMistake(password: string): string | undefined {
  return password.length < minPasswordLength ? `Use at least ${minPasswordLength} characters.` : undefined;
}

/** What to fix, by box. The server checks the same again, and also refuses passwords that are easy to guess. */
export function findSignUpMistakes({ name, email, password }: SignUpFields): Partial<SignUpFields> {
  const wrongEmail = emailMistake(email);
  const wrongPassword = newPasswordMistake(password);
  return {
    ...(tidyLine(name) === "" && { name: "Enter your name." }),
    ...(wrongEmail && { email: wrongEmail }),
    ...(wrongPassword && { password: wrongPassword }),
  };
}

export function findSignInMistakes({ email, password }: SignInFields): Partial<SignInFields> {
  const wrongEmail = emailMistake(email);
  return {
    ...(wrongEmail && { email: wrongEmail }),
    ...(password === "" && { password: "Enter your password." }),
  };
}

export function findNewPasswordMistakes({ current, next }: NewPasswordFields): Partial<NewPasswordFields> {
  const wrongNext = newPasswordMistake(next);
  return {
    ...(current === "" && { current: "Enter your current password." }),
    ...(wrongNext && { next: wrongNext }),
  };
}
