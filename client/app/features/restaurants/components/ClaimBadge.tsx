import { LuBadgeCheck, LuStore } from "react-icons/lu";

type Props = {
  isClaimed: boolean;
  /** Small, and only there while its card shows its details. The card must be a `group`. */
  isOnCard?: boolean;
};

const cardStyle =
  "gap-1 px-1.5 text-xs whitespace-nowrap max-[11rem]:px-0.5 opacity-0 transition-opacity duration-300 group-hover:opacity-100 group-has-focus-visible:opacity-100";

/**
 * Says whether the owner looks after the page: green for yes, maroon for not yet. The thin edge
 * keeps both visible on dark photos.
 */
export default function ClaimBadge({ isClaimed, isOnCard = false }: Props) {
  const Icon = isClaimed ? LuBadgeCheck : LuStore;

  return (
    <span
      className={`inline-flex items-center rounded-sm py-1 font-semibold text-surface inset-ring inset-ring-surface/70 ${isClaimed ? "bg-primary" : "bg-claim"} ${isOnCard ? cardStyle : "gap-1.5 px-2.5 text-sm"}`}
    >
      {/* With very large text on a small phone, a card only has room for the words. */}
      <Icon aria-hidden="true" className={`size-4 shrink-0 ${isOnCard ? "max-[11rem]:hidden" : ""}`} />
      {isClaimed ? "Claimed by owner" : "Not claimed yet"}
    </span>
  );
}
