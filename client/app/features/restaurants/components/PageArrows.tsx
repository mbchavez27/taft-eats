import { LuChevronLeft, LuChevronRight } from "react-icons/lu";
import ArrowButton from "./ArrowButton";

type Props = {
  /** What the pages hold, such as "landmarks". */
  of: string;
  /** Counts from 1. */
  page: number;
  pageCount: number;
  onChange: (page: number) => void;
};

const arrowStyle =
  "flex transition-colors hover:bg-line/60 aria-disabled:opacity-30 aria-disabled:hover:bg-transparent";

/** Two arrows with the page number between them, such as "1/2". */
export default function PageArrows({ of, page, pageCount, onChange }: Props) {
  return (
    <div className="flex shrink-0 items-center text-sm text-ink-soft tabular-nums">
      <ArrowButton label={`Previous ${of}`} Icon={LuChevronLeft} isEnabled={page > 1} className={arrowStyle} onPress={() => onChange(page - 1)} />
      <span aria-live="polite">
        <span className="sr-only">Page </span>
        {page}
        <span aria-hidden="true">/</span>
        <span className="sr-only"> of </span>
        {pageCount}
      </span>
      <ArrowButton label={`Next ${of}`} Icon={LuChevronRight} isEnabled={page < pageCount} className={arrowStyle} onPress={() => onChange(page + 1)} />
    </div>
  );
}
