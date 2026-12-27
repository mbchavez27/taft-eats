import FoodAvatar from "~/components/shared/FoodAvatar";
import { useAccount } from "../hooks/use-account";
import AccountActions from "./AccountActions";

type Props = { onChoose: () => void };

/** Why to sign in and the ways to, or who is signed in and the way out. Opens under the account link. */
export default function AccountCard({ onChoose }: Props) {
  const account = useAccount();

  return (
    <div className="w-72 rounded-md bg-surface p-4 text-ink shadow-xl ring-1 shadow-ink/15 ring-ink/5">
      {account ? (
        <div className="mb-4 flex items-center gap-3 border-b border-line pb-4">
          <FoodAvatar name={account.name} />
          <p className="min-w-0 leading-snug font-bold tracking-tight wrap-break-word">
            {account.name}
            {/* Plain words here: the outlined badge would crowd the name. */}
            {account.school && <span className="block text-sm font-normal tracking-normal text-ink-soft">{account.school}</span>}
          </p>
        </div>
      ) : (
        <div className="mb-4">
          <p className="text-lg leading-snug font-bold tracking-tight">Hungry around Taft?</p>
          <p className="mt-1 text-sm text-pretty text-ink-soft">Sign in to review places and add dishes.</p>
        </div>
      )}
      <AccountActions onChoose={onChoose} />
    </div>
  );
}
