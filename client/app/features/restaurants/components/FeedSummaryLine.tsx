import { formatPeso, type FeedSummary } from "../domain/restaurant.domain";

type Props = { summary: FeedSummary };

/** Only for screen readers, which cannot see the cards change when a filter is picked. */
export default function FeedSummaryLine({ summary: { count, lowestPrice } }: Props) {
  return (
    <p className="sr-only">
      {count} {count === 1 ? "place" : "places"} near Taft, from {formatPeso(lowestPrice)}
    </p>
  );
}
