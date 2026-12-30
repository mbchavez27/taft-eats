import { useRef, useState } from "react";
import { LuKeyRound } from "react-icons/lu";
import { lineButtonStyle } from "~/components/shared/button-style";
import ChangePasswordDialog from "./ChangePasswordDialog";

type Props = { email: string };

/** For people who sign in with a password. */
export default function ChangePassword({ email }: Props) {
  const buttonRef = useRef<HTMLButtonElement>(null);
  const [isOpen, setIsOpen] = useState(false);
  const [news, setNews] = useState("");

  function handleOpen() {
    setNews("");
    setIsOpen(true);
  }

  function handleClose() {
    setIsOpen(false);
    // Safari doesn't return to a button that was tapped.
    buttonRef.current?.focus({ preventScroll: true });
  }

  return (
    <div className="mt-5">
      <button ref={buttonRef} type="button" aria-haspopup="dialog" onClick={handleOpen} className={lineButtonStyle}>
        <LuKeyRound aria-hidden="true" className="size-4 shrink-0" />
        Change password
      </button>
      {/* Always there, so screen readers notice when it gets words. */}
      <p role="status" className="font-medium text-pretty text-primary not-empty:mt-3">
        {news}
      </p>
      {isOpen && (
        <ChangePasswordDialog
          email={email}
          onChanged={() => setNews("Your password is changed. Your other devices are signed out.")}
          onClose={handleClose}
        />
      )}
    </div>
  );
}
