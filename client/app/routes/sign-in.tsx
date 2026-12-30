import { AuthPage, SignInForm } from "~/features/account";
import { sendToApi } from "~/lib/api.server";
import { sendForm } from "~/lib/connection";
import { readBox } from "~/lib/read-box";
import type { Route } from "./+types/sign-in";

export function meta() {
  return [{ title: "Sign in | Taft Eats" }];
}

export async function action({ request }: Route.ActionArgs) {
  const typed = await request.formData();
  return sendToApi(request, "POST", "/sessions", { email: readBox(typed, "email"), password: readBox(typed, "password") });
}

export function clientAction({ serverAction }: Route.ClientActionArgs) {
  return sendForm(() => serverAction());
}

export default function SignIn() {
  return (
    <AuthPage page="sign-in" title="Sign in" other={{ question: "New here?", label: "Sign up", address: "/sign-up" }}>
      <SignInForm />
    </AuthPage>
  );
}
