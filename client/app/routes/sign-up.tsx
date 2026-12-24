import ComingSoon from "~/components/shared/ComingSoon";
import { SampleSignIn } from "~/features/account";

export function meta() {
  return [{ title: "Sign up | Taft Eats" }];
}

export default function SignUp() {
  return (
    <ComingSoon title="Sign up" description="Soon you'll be able to make an account to save places and write reviews. For now, you can try it out.">
      <SampleSignIn other={{ question: "Already have an account?", label: "Sign in", address: "/sign-in" }} />
    </ComingSoon>
  );
}
