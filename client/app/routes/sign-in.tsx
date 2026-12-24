import ComingSoon from "~/components/shared/ComingSoon";
import { SampleSignIn } from "~/features/account";

export function meta() {
  return [{ title: "Sign in | Taft Eats" }];
}

export default function SignIn() {
  return (
    <ComingSoon title="Sign in" description="Soon you'll be able to sign in to save places and write reviews. For now, you can try it out.">
      <SampleSignIn other={{ question: "New here?", label: "Sign up", address: "/sign-up" }} />
    </ComingSoon>
  );
}
