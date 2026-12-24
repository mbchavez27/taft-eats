import type { StarCounts } from "../domain/restaurant.domain";
import { starShares } from "../domain/review.domain";

type Props = {
  counts: StarCounts;
  /** Opens the reviews with this many stars. */
  onChoose: (stars: number, button: HTMLButtonElement) => void;
};

/** How many reviews gave each number of stars. A click on one shows those reviews. */
export default function StarBars({ counts, onChoose }: Props) {
  return (
    <ul className="text-[0.9375rem] tabular-nums">
      {starShares(counts).map(({ stars, count, percent }) => (
        <li key={stars}>
          <button
            type="button"
            aria-haspopup="dialog"
            disabled={count === 0}
            onClick={(event) => onChoose(stars, event.currentTarget)}
            className="-mx-2 flex min-h-11 w-[calc(100%+1rem)] cursor-pointer items-center gap-3 rounded-md px-2 transition-colors duration-200 hover:bg-line/50 active:opacity-70 disabled:cursor-default disabled:bg-transparent disabled:opacity-100 md:min-h-10"
          >
            <span className="shrink-0">
              {stars}{" "}
              <span aria-hidden="true" className="text-gold">
                ★
              </span>
              <span className="sr-only">{stars === 1 ? "star:" : "stars:"}</span>
            </span>
            <span aria-hidden="true" className="h-1.5 grow overflow-hidden rounded-xs bg-line">
              <span className="block h-full rounded-xs bg-primary" style={{ width: `${percent}%` }} />
            </span>
            <span className="min-w-10 shrink-0 text-right text-ink-soft">
              {count}
              <span className="sr-only"> {count === 1 ? "review" : "reviews"}</span>
            </span>
          </button>
        </li>
      ))}
    </ul>
  );
}
