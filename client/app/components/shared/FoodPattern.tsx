import { foods } from "./foods";

/** One spot per food, in percent. Fixed, so the server and the browser draw the same. The middle stays calm for words, and phones leave out the ones that would end up behind them. */
const spots: readonly Readonly<{ left: number; top: number; turn: number; isWideOnly?: boolean }>[] = [
  { left: 4, top: 12, turn: -14 },
  { left: 15, top: 58, turn: 10, isWideOnly: true },
  { left: 25, top: 16, turn: 18 },
  { left: 6, top: 94, turn: 8 },
  { left: 20, top: 84, turn: -10, isWideOnly: true },
  { left: 13, top: 32, turn: -20 },
  { left: 93, top: 14, turn: 12 },
  { left: 83, top: 54, turn: -12, isWideOnly: true },
  { left: 73, top: 14, turn: -8 },
  { left: 94, top: 94, turn: -18 },
  { left: 80, top: 85, turn: 14, isWideOnly: true },
  { left: 85, top: 30, turn: 22 },
];

/** Faint food behind something, only for looks. Its box must be `relative isolate overflow-hidden`. */
export default function FoodPattern() {
  return (
    <div aria-hidden="true" className="absolute inset-0 -z-10 text-primary/15">
      {spots.map(({ left, top, turn, isWideOnly }, index) => {
        const Food = foods[index];
        return (
          Food && (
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
