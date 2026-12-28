import { useEffect, useEffectEvent, useState, type ReactNode } from "react";
import { Link, useLocation } from "react-router";
import { lineButtonStyle, tallSandButtonStyle } from "~/components/shared/button-style";
import { readDestination } from "../domain/destination.domain";
import { useAccount } from "../hooks/use-account";
import { useGoOn } from "../hooks/use-go-on";
import GoogleButton from "./GoogleButton";
import SchoolBadge from "./SchoolBadge";

/** Each page moves under its own name, so sign up can come from the right and sign in from the left. */
const moveStyles = {
  "sign-in": "[view-transition-name:sign-in-page]",
  "sign-up": "[view-transition-name:sign-up-page]",
};

type Props = {
  page: keyof typeof moveStyles;
  title: string;
  /** The form for an email and password. */
  children: ReactNode;
  /** The other page, for people who need that one instead. */
  other: Readonly<{ question: string; label: string; address: string }>;
};

/** What sign in and sign up share: the form, then Google below it. */
export default function AuthPage({ page, title, children, other }: Props) {
  const account = useAccount();
  const location = useLocation();
  const state: unknown = location.state;
  const destination = readDestination(location.search);
  const goOn = useEffectEvent(useGoOn());
  /** Only for who came here signed in. Someone who signs in here keeps the form until the next page is there. */
  const [visitor, setVisitor] = useState(account);
  if (visitor && !account) setVisitor(undefined);
  const hasSignedIn = account !== undefined && visitor === undefined;

  useEffect(() => {
    if (hasSignedIn) goOn();
  }, [hasSignedIn]);

  return (
    <main className="page-container pt-8 pb-14 md:pt-12">
      <div className={`mx-auto max-w-sm ${moveStyles[page]}`}>
        <h1 className="text-[1.75rem] leading-tight font-bold tracking-tight md:text-[2rem]">{title}</h1>
        {visitor ? (
          <>
            <p className="mt-2 wrap-break-word">
              You're signed in as {visitor.name}
              {visitor.school && <SchoolBadge school={visitor.school} />}
            </p>
            <Link to="/" className={`mt-5 ${tallSandButtonStyle}`}>
              See places to eat
            </Link>
          </>
        ) : (
          <>
            {destination && <p className="mt-1.5 text-pretty text-ink-soft">{destination.reason}</p>}
            <div className="mt-6">{children}</div>
            <p className="my-5 flex items-center gap-3 text-sm text-ink-soft before:h-px before:flex-1 before:bg-line after:h-px after:flex-1 after:bg-line">
              or
            </p>
            <div>
              <GoogleButton />
              <p className="mt-2 text-sm text-pretty text-ink-soft">Any school email near Taft gets a badge.</p>
            </div>
            <p className="mt-6 text-center text-[0.9375rem]">
              {other.question}{" "}
              {/* Takes the place of this page, so going back still leads to where they came from. */}
              <Link to={{ pathname: other.address, search: location.search }} state={state} replace viewTransition className={`ml-1.5 ${lineButtonStyle}`}>
                {other.label}
              </Link>
            </p>
          </>
        )}
      </div>
    </main>
  );
}
