import type { StarCounts } from "../domain/restaurant.domain";
import { starShares } from "../domain/review.domain";

type Props = { counts: StarCounts };

/** How many reviews gave each number of stars. */
export default function StarBars({ counts }: Props) {
  return (
    <ul className="space-y-3 tabular-nums">
      {starShares(counts).map(({ stars, count, percent }) => (
        <li key={stars} className="flex items-center gap-3">
          <span className="shrink-0">
            {stars} <span aria-hidden="true">★</span>
            <span className="sr-only">{stars === 1 ? "star:" : "stars:"}</span>
          </span>
          <span aria-hidden="true" className="h-2 grow overflow-hidden rounded-xs bg-line">
            <span className="block h-full bg-primary" style={{ width: `${percent}%` }} />
          </span>
          <span className="min-w-10 shrink-0 text-right text-ink-soft">
            {count}
            <span className="sr-only"> {count === 1 ? "review" : "reviews"}</span>
          </span>
        </li>
      ))}
    </ul>
  );
}
