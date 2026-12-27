import { useRef, useState, type ComponentProps } from "react";
import { LuLogOut, LuPencil } from "react-icons/lu";
import { sweepToGreenStyle, sweepToLightStyle, tiltIconStyle } from "~/components/shared/button-style";
import { updateAccount, useAccount } from "../hooks/use-account";
import { useSignOut } from "../hooks/use-sign-out";
import AccountInformation from "./AccountInformation";
import EditProfileDialog from "./EditProfileDialog";
import ProfileLayout from "./ProfileLayout";

type Props = Pick<ComponentProps<typeof ProfileLayout>, "numbers" | "posts"> & {
  /** Changes the name on what they posted before. */
  onRename: (from: string, to: string) => void;
};

/** Someone's own page, with what is private and the buttons to change it. */
export default function AccountPage({ numbers, posts, onRename }: Props) {
  const account = useAccount();
  const [isEditing, setIsEditing] = useState(false);
  const editRef = useRef<HTMLButtonElement>(null);
  const signOut = useSignOut();

  // The route keeps everyone else out.
  if (!account) return null;

  function handleClose() {
    setIsEditing(false);
    // Safari doesn't return to a button that was tapped.
    editRef.current?.focus({ preventScroll: true });
  }

  return (
    <>
      <ProfileLayout
        person={account}
        numbers={numbers}
        actions={
          <>
            <button ref={editRef} type="button" aria-haspopup="dialog" onClick={() => setIsEditing(true)} className={sweepToLightStyle}>
              <LuPencil aria-hidden="true" className={tiltIconStyle} />
              Edit profile
            </button>
            <button type="button" onClick={() => void signOut()} className={sweepToGreenStyle}>
              <LuLogOut aria-hidden="true" className={tiltIconStyle} />
              Sign out
            </button>
          </>
        }
        about={{ title: "Account information", content: <AccountInformation account={account} /> }}
        posts={posts}
      />
      {isEditing && (
        <EditProfileDialog
          account={account}
          onSave={(name, bio) => {
            onRename(account.name, name);
            updateAccount({ name, bio });
          }}
          onClose={handleClose}
        />
      )}
    </>
  );
}
