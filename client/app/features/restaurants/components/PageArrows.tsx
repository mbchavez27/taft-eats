import { LuChevronLeft, LuChevronRight } from "react-icons/lu";
import ArrowButton from "./ArrowButton";

type Props = {
  /** What the pages hold, such as "landmarks". */
  of: string;
  /** Counts from 1. */
  page: number;
  pageCount: number;
  onChange: (page: number) => void;
  /** Cream on a dark box, for on top of a photo. */
  isOnPhoto?: boolean;
};

const arrowStyle = "flex transition-colors aria-disabled:opacity-30 aria-disabled:hover:bg-transparent";

/** Two arrows with the page number between them, such as "1/2". */
export default function PageArrows({ of, page, pageCount, onChange, isOnPhoto = false }: Props) {
  const arrow = `${arrowStyle} ${isOnPhoto ? "outline-surface hover:bg-black/30" : "text-ink hover:bg-line/60"}`;

  return (
    <div
      className={`flex shrink-0 items-center text-sm tabular-nums ${isOnPhoto ? "h-11 rounded-md bg-black/50 font-medium text-surface md:px-1" : "text-ink-soft"}`}
    >
      <ArrowButton label={`Previous ${of}`} Icon={LuChevronLeft} isEnabled={page > 1} className={arrow} onPress={() => onChange(page - 1)} />
      <span aria-live="polite">
        <span className="sr-only">{isOnPhoto ? "Photo" : "Page"} </span>
        {page}
        <span aria-hidden="true">/</span>
        <span className="sr-only"> of </span>
        {pageCount}
      </span>
      <ArrowButton label={`Next ${of}`} Icon={LuChevronRight} isEnabled={page < pageCount} className={arrow} onPress={() => onChange(page + 1)} />
    </div>
  );
}
