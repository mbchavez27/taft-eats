import { useAccount } from "../hooks/use-account";
import AccountActions from "./AccountActions";
import DlsuBadge from "./DlsuBadge";

/** The bottom of the sidebar: who is signed in, and the ways in or out. */
export default function SideAccount() {
  const account = useAccount();

  return (
    <>
      {account && (
        <p className="pb-3 font-bold tracking-tight wrap-break-word">
          {account.name}
          {account.isFromDlsu && <DlsuBadge />}
        </p>
      )}
      <AccountActions />
    </>
  );
}
