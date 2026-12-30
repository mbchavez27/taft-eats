import { useEffect, useEffectEvent, useRef } from "react";
import { LuArrowRight, LuLogOut } from "react-icons/lu";
import { useLocation } from "react-router";
import { arrowIconStyle, lineButtonStyle, solidButtonStyle, tallSandButtonStyle, tiltIconStyle } from "~/components/shared/button-style";
import PageLink from "~/components/shared/PageLink";
import { useAccount } from "../hooks/use-account";
import { useSignOut } from "../hooks/use-sign-out";

type Props = { onChoose?: () => void };

/** Sign in and sign up, or the account and sign out. Shared by the account card and the sidebar. */
export default function AccountActions({ onChoose }: Props) {
  const account = useAccount();
  const isOnAccount = useLocation().pathname === "/account";
  const boxRef = useRef<HTMLDivElement>(null);

  const signOut = useSignOut();
  const isSigningOut = useRef(false);
  const isSignedIn = account !== undefined;

  function handleSignOut() {
    if (isOnAccount) onChoose?.();
    else isSigningOut.current = true;
    void signOut();
  }

  const continueSignedOut = useEffectEvent(() => {
    // The button is gone, so continue at what took its place.
    boxRef.current?.querySelector("a")?.focus({ preventScroll: true });
    onChoose?.();
  });

  useEffect(() => {
    if (isSignedIn || !isSigningOut.current) return;
    isSigningOut.current = false;
    continueSignedOut();
  }, [isSignedIn]);

  return (
    <div ref={boxRef}>
      {account ? (
        <>
          <PageLink
            to="/account"
            viewTransition={!isOnAccount}
            aria-current={isOnAccount ? "page" : undefined}
            onClick={onChoose}
            className={`w-full ${tallSandButtonStyle}`}
          >
            View account
          </PageLink>
          <button
            type="button"
            onClick={handleSignOut}
            className="group/button mt-1 flex min-h-11 w-full cursor-pointer items-center justify-center gap-2 rounded-md font-medium text-ink-soft outline-primary transition-colors hover:bg-line/40 active:opacity-70"
          >
            <LuLogOut aria-hidden="true" className={tiltIconStyle} />
            Sign out
          </button>
        </>
      ) : (
        <>
          <PageLink to="/sign-in" viewTransition onClick={onChoose} className={`w-full ${solidButtonStyle}`}>
            Sign in
            <LuArrowRight aria-hidden="true" className={arrowIconStyle} />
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
