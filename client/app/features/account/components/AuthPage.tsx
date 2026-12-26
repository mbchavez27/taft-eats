import type { ReactNode } from "react";
import { Link, useLocation } from "react-router";
import { lineButtonStyle, tallSandButtonStyle } from "~/components/shared/button-style";
import { useAccount } from "../hooks/use-account";
import DlsuBadge from "./DlsuBadge";
import GoogleButton from "./GoogleButton";

type Props = {
  title: string;
  /** The form for an email and password. */
  children: ReactNode;
  /** The other page, for people who need that one instead. */
  other: Readonly<{ question: string; label: string; address: string }>;
};

/** What sign in and sign up share: Google first, because it is the fastest, then the form. */
export default function AuthPage({ title, children, other }: Props) {
  const account = useAccount();
  const state: unknown = useLocation().state;

  return (
    <main className="page-container pt-8 pb-14 md:pt-12">
      <div className="mx-auto max-w-sm">
        <h1 className="text-[1.75rem] leading-tight font-bold tracking-tight md:text-[2rem]">{title}</h1>
        {account ? (
          <>
            <p className="mt-2 wrap-break-word">
              You're signed in as {account.name}
              {account.isFromDlsu && <DlsuBadge />}
            </p>
            <Link to="/" className={`mt-5 ${tallSandButtonStyle}`}>
              See places to eat
            </Link>
          </>
        ) : (
          <>
            <p className="mt-1.5 text-[0.9375rem] text-pretty text-ink-soft">
              Only a preview for now, so don't use a real password. It ends when you reload.
            </p>
            <div className="mt-6">
              <GoogleButton />
              <p className="mt-2 text-sm text-pretty text-ink-soft">DLSU students: use your @dlsu.edu.ph account.</p>
            </div>
            <p className="my-5 flex items-center gap-3 text-sm text-ink-soft before:h-px before:flex-1 before:bg-line after:h-px after:flex-1 after:bg-line">
              or
            </p>
            {children}
            <p className="mt-5 text-[0.9375rem]">
              {other.question}{" "}
              {/* Takes the place of this page, so going back still leads to where they came from. */}
              <Link to={other.address} state={state} replace className={`ml-1.5 ${lineButtonStyle}`}>
                {other.label}
              </Link>
            </p>
          </>
        )}
      </div>
    </main>
  );
}
