import { AuthPage, SignInForm } from "~/features/account";

export function meta() {
  return [{ title: "Sign in | Taft Eats" }];
}

export default function SignIn() {
  return (
    <AuthPage page="sign-in" title="Sign in" other={{ question: "New here?", label: "Sign up", address: "/sign-up" }}>
      <SignInForm />
    </AuthPage>
  );
}
