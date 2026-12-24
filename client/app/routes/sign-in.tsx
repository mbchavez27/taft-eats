import { Link } from "react-router";
import { sandButtonStyle } from "~/components/shared/button-style";
import ComingSoon from "~/components/shared/ComingSoon";

export function meta() {
  return [{ title: "Sign in | Taft Eats" }];
}

export default function SignIn() {
  return (
    <ComingSoon title="Sign in" description="Soon you'll be able to sign in to save places and write reviews.">
      <p className="mt-2 text-[0.9375rem]">
        New here?{" "}
        <Link
          to="/sign-up"
          className={`ml-1.5 ${sandButtonStyle}`}
        >
          Sign up
        </Link>
      </p>
    </ComingSoon>
  );
}
