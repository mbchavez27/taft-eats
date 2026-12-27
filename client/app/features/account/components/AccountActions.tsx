import { useRef } from "react";
import { flushSync } from "react-dom";
import { solidButtonStyle, tallSandButtonStyle } from "~/components/shared/button-style";
import PageLink from "~/components/shared/PageLink";
import { signOut, useAccount } from "../hooks/use-account";

type Props = { onChoose?: () => void };

/** Sign in and sign up, or sign out. Shared by the account card and the sidebar. */
export default function AccountActions({ onChoose }: Props) {
  const account = useAccount();
  const boxRef = useRef<HTMLDivElement>(null);

  function handleSignOut() {
    flushSync(signOut);
    // The button is gone, so continue at what took its place.
    boxRef.current?.querySelector("a")?.focus({ preventScroll: true });
    onChoose?.();
  }

  return (
    <div ref={boxRef}>
      {account ? (
        <button type="button" onClick={handleSignOut} className={`w-full cursor-pointer ${tallSandButtonStyle}`}>
          Sign out
        </button>
      ) : (
        <>
          <PageLink to="/sign-in" viewTransition onClick={onChoose} className={`w-full ${solidButtonStyle}`}>
            Sign in
          </PageLink>
          <PageLink
            to="/sign-up"
            viewTransition
            onClick={onChoose}
            className="mt-1 flex min-h-11 items-center justify-center rounded-md font-medium text-primary outline-primary transition-colors hover:bg-primary-soft active:opacity-70"
          >
            Sign up
          </PageLink>
        </>
      )}
    </div>
  );
}
