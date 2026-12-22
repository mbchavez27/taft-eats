import { formatPeso, type FeedSummary } from "../domain/restaurant.domain";

type Props = { summary: FeedSummary };

export default function FeedSummaryLine({ summary: { count, lowestPrice } }: Props) {
  return (
    <p className="mt-0.5 text-[0.8125rem] text-ink-soft tabular-nums">
      <strong className="font-semibold text-primary">{count}</strong>{" "}
      {count === 1 ? "place" : "places"} near Taft, from{" "}
      <strong className="font-semibold text-primary">{formatPeso(lowestPrice)}</strong>
    </p>
  );
}
