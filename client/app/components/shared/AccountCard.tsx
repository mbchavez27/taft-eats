import AccountActions from "./AccountActions";

type Props = { onChoose: () => void };

/** Ways to get into an account. Opens under the sign in link. */
export default function AccountCard({ onChoose }: Props) {
  return (
    <div className="w-60 rounded-md bg-surface p-3 text-center text-sm text-ink shadow-xl ring-1 shadow-ink/15 ring-ink/5">
      <p className="pt-1 pb-3 text-base font-bold tracking-tight">Taft Eats</p>
      <AccountActions onChoose={onChoose} />
    </div>
  );
}
