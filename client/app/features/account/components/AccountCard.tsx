import { useAccount } from "../hooks/use-account";
import AccountActions from "./AccountActions";
import SchoolBadge from "./SchoolBadge";

type Props = { onChoose: () => void };

/** Ways into an account, or out of it. Opens under the account link. */
export default function AccountCard({ onChoose }: Props) {
  const account = useAccount();

  return (
    <div className="w-60 rounded-md bg-surface p-3 text-center text-sm text-ink shadow-xl ring-1 shadow-ink/15 ring-ink/5">
      <p className="pt-1 pb-3 text-base font-bold tracking-tight wrap-break-word">
        {account?.name ?? "Taft Eats"}
        {account?.school && <SchoolBadge school={account.school} />}
      </p>
      <AccountActions onChoose={onChoose} />
    </div>
  );
}
