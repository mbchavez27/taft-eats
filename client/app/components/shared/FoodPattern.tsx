import { foods } from "./foods";

/** The one at the top right, where a close button can be. */
const cornerLeft = 93;

/** One spot per food, in percent. Fixed, so the server and the browser draw the same. The middle stays calm for words, and phones leave out the ones that would end up behind them. */
const spots: readonly Readonly<{ left: number; top: number; turn: number; isWideOnly?: boolean }>[] = [
  { left: 4, top: 12, turn: -14 },
  { left: 15, top: 58, turn: 10, isWideOnly: true },
  { left: 25, top: 16, turn: 18 },
  { left: 6, top: 94, turn: 8 },
  { left: 20, top: 84, turn: -10, isWideOnly: true },
  { left: 13, top: 32, turn: -20 },
  { left: cornerLeft, top: 14, turn: 12 },
  { left: 83, top: 54, turn: -12, isWideOnly: true },
  { left: 73, top: 14, turn: -8 },
  { left: 94, top: 94, turn: -18 },
  { left: 80, top: 85, turn: 14, isWideOnly: true },
  { left: 85, top: 30, turn: 22 },
];

type Props = {
  /** Leaves room for a close button at the top right. */
  hasCloseButton?: boolean;
};

/** Faint food behind something, only for looks. Its box must be `relative isolate overflow-hidden`. */
export default function FoodPattern({ hasCloseButton = false }: Props) {
  return (
    <div aria-hidden="true" className="absolute inset-0 -z-10 text-primary/15">
      {spots.map(({ left, top, turn, isWideOnly }, index) => {
        const Food = foods[index];
        return (
          Food &&
          !(hasCloseButton && left === cornerLeft) && (
            <Food
              key={index}
              className={`absolute size-10 -translate-1/2 md:size-14 ${isWideOnly ? "max-md:hidden" : ""}`}
              style={{ left: `${left}%`, top: `${top}%`, rotate: `${turn}deg` }}
            />
          )
        );
      })}
    </div>
  );
}
