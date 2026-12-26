import { LuChevronDown } from "react-icons/lu";
import { lineButtonStyle } from "~/components/shared/button-style";

type Props = { isExpanded: boolean; onToggle: () => void };

/** Under a list that only shows its start. */
export default function ViewMoreButton({ isExpanded, onToggle }: Props) {
  return (
    <button type="button" aria-expanded={isExpanded} onClick={onToggle} className={`mt-1 md:mt-2 ${lineButtonStyle}`}>
      {isExpanded ? "View less" : "View more"}
      <LuChevronDown
        aria-hidden="true"
        className={`size-4 shrink-0 transition-[rotate] duration-200 motion-reduce:transition-none ${isExpanded ? "rotate-180" : ""}`}
      />
    </button>
  );
}
