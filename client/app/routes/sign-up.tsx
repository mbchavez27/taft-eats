import { Link } from "react-router";
import ComingSoon from "~/components/shared/ComingSoon";

export function meta() {
  return [{ title: "Sign up | Taft Eats" }];
}

export default function SignUp() {
  return (
    <ComingSoon title="Sign up" description="Soon you'll be able to make an account to save places and write reviews.">
      <p className="mt-2 text-[0.9375rem]">
        Already have an account?{" "}
        <Link
          to="/sign-in"
          className="inline-flex h-11 items-center font-medium text-primary underline underline-offset-4 active:opacity-70"
        >
          Sign in
        </Link>
      </p>
    </ComingSoon>
  );
}
