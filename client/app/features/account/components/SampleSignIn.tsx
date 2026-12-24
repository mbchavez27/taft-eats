import { Link, useLocation, useNavigate } from "react-router";
import { sandButtonStyle, solidButtonStyle } from "~/components/shared/button-style";
import { readErrand } from "../domain/errand.domain";
import { signInAsSample, useAccount } from "../hooks/use-account";
import { rememberErrand } from "../hooks/use-errand";

type Props = {
  /** The other page, for people who need that one instead. */
  other: Readonly<{ question: string; label: string; address: string }>;
};

/** Lets people try the site as a sample student until real accounts exist. */
export default function SampleSignIn({ other }: Props) {
  const account = useAccount();
  const navigate = useNavigate();
  const state: unknown = useLocation().state;

  function handleSignIn() {
    const errand = readErrand(state);
    signInAsSample();
    if (!errand) return void navigate("/");
    rememberErrand(errand);
    // The page they came from is always the one before this, with its filters and spot.
    void navigate(-1);
  }

  if (account) return <p className="mt-5">You're signed in as {account.name}</p>;

  return (
    <>
      <button type="button" onClick={handleSignIn} className={`mt-5 cursor-pointer ${solidButtonStyle}`}>
        Try it as a sample student
      </button>
      <p className="mt-2 text-[0.9375rem] text-ink-soft">No email or password needed. It ends when you reload.</p>
      <p className="mt-5 text-[0.9375rem]">
        {other.question}{" "}
        {/* Takes the place of this page, so going back still leads to where they came from. */}
        <Link to={other.address} state={state} replace className={`ml-1.5 ${sandButtonStyle}`}>
          {other.label}
        </Link>
      </p>
    </>
  );
}
