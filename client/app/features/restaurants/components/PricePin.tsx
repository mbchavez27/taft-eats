import { formatPeso, type Restaurant } from "../domain/restaurant.domain";

type Props = {
  restaurant: Restaurant;
  isSelected: boolean;
  onSelect: (pin: HTMLButtonElement) => void;
};

/** A place on the map: a label with its lowest price. */
export default function PricePin({ restaurant: { name, price, isOpen }, isSelected, onSelect }: Props) {
  const lowestPrice = formatPeso(price.min);
  const color = isSelected ? "bg-ink scale-110" : isOpen ? "bg-primary" : "bg-ink-soft";

  return (
    // Padded to 44px for easy tapping. The label drawn inside is smaller.
    <button
      type="button"
      aria-label={`${name}, from ${lowestPrice}${isOpen ? "" : ", closed"}`}
      aria-expanded={isSelected}
      onClick={(event) => onSelect(event.currentTarget)}
      className="flex h-11 min-w-11 cursor-pointer items-center justify-center rounded-md active:opacity-70"
    >
      <span
        className={`rounded-md border border-surface font-sans px-2 py-0.5 text-[0.8125rem] font-semibold text-surface tabular-nums ${color}`}
      >
        {lowestPrice}
      </span>
    </button>
  );
}
