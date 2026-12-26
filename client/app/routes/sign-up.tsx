import { AuthPage, SignUpForm } from "~/features/account";

export function meta() {
  return [{ title: "Sign up | Taft Eats" }];
}

export default function SignUp() {
  return (
    <AuthPage title="Sign up" other={{ question: "Already have an account?", label: "Sign in", address: "/sign-in" }}>
      <SignUpForm />
    </AuthPage>
  );
}
