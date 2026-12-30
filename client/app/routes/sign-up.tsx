import { AuthPage, SignUpForm } from "~/features/account";
import { sendToApi } from "~/lib/api.server";
import { sendForm } from "~/lib/connection";
import { readBox } from "~/lib/read-box";
import type { Route } from "./+types/sign-up";

export function meta() {
  return [{ title: "Sign up | Taft Eats" }];
}

export async function action({ request }: Route.ActionArgs) {
  const typed = await request.formData();
  return sendToApi(request, "POST", "/accounts", {
    name: readBox(typed, "name"),
    email: readBox(typed, "email"),
    password: readBox(typed, "password"),
  });
}

export function clientAction({ serverAction }: Route.ClientActionArgs) {
  return sendForm(() => serverAction());
}

export default function SignUp() {
  return (
    <AuthPage page="sign-up" title="Sign up" other={{ question: "Already have an account?", label: "Sign in", address: "/sign-in" }}>
      <SignUpForm />
    </AuthPage>
  );
}
