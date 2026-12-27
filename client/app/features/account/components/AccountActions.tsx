import { useRef } from "react";
import { flushSync } from "react-dom";
import { lineButtonStyle, solidButtonStyle, tallSandButtonStyle } from "~/components/shared/button-style";
import PageLink from "~/components/shared/PageLink";
import { signOut, useAccount } from "../hooks/use-account";

type Props = { onChoose?: () => void };

/** Sign in and sign up, or the account and sign out. Shared by the account card and the sidebar. */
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
        <>
          {/* The page doesn't exist yet, so this leads to "not found" for now. */}
          <PageLink to="/account" onClick={onChoose} className={`w-full ${tallSandButtonStyle}`}>
            View account
          </PageLink>
          <button
            type="button"
            onClick={handleSignOut}
            className="mt-1 flex min-h-11 w-full cursor-pointer items-center justify-center rounded-md font-medium text-ink-soft outline-primary transition-colors hover:bg-line/40 active:opacity-70"
          >
            Sign out
          </button>
        </>
      ) : (
        <>
          <PageLink to="/sign-in" viewTransition onClick={onChoose} className={`w-full ${solidButtonStyle}`}>
            Sign in
          </PageLink>
          <p className="mt-2 text-center text-[0.9375rem]">
            New here?{" "}
            <PageLink to="/sign-up" viewTransition onClick={onChoose} className={`ml-1.5 ${lineButtonStyle}`}>
              Sign up
            </PageLink>
          </p>
        </>
      )}
    </div>
  );
}
