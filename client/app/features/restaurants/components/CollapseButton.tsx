import type { ReactNode } from "react";
import { LuChevronDown } from "react-icons/lu";

type Props = { isExpanded: boolean; onToggle: () => void; children: ReactNode };

/** A row with a title and an arrow that opens and closes what is below it. */
export default function CollapseButton({ isExpanded, onToggle, children }: Props) {
  return (
    <button
      type="button"
      aria-expanded={isExpanded}
      onClick={onToggle}
      className="flex w-full cursor-pointer items-center justify-between gap-3 rounded-md text-left text-[0.9375rem] font-semibold text-ink outline-primary active:opacity-70"
    >
      {children}
      <LuChevronDown
        aria-hidden="true"
        className={`size-5 shrink-0 text-primary transition-[rotate] duration-200 motion-reduce:transition-none ${isExpanded ? "rotate-180" : ""}`}
      />
    </button>
  );
}
