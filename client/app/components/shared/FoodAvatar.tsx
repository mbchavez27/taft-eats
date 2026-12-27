import { LuSoup } from "react-icons/lu";
import { numberFromName } from "~/lib/number-from-name";
import { foods } from "./foods";

type Props = {
  name: string;
  /** For the top of an account page. */
  isLarge?: boolean;
};

/** A little food picture for a person. The same name always gets the same one. */
export default function FoodAvatar({ name, isLarge = false }: Props) {
  const number = numberFromName(name);
  const Food = foods[number % foods.length] ?? LuSoup;
  const isGreen = Math.floor(number / foods.length) % 2 === 0;

  return (
    // With very large text on a small phone, the name needs its room.
    <span
      aria-hidden="true"
      className={`flex shrink-0 items-center justify-center rounded-md max-[12rem]:hidden ${isLarge ? "size-24 md:size-28" : "size-11"} ${isGreen ? "bg-primary text-surface" : "bg-gold-bright text-ink"}`}
    >
      <Food className={isLarge ? "size-12 md:size-14" : "size-6"} />
    </span>
  );
}
