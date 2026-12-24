import type { IconType } from "react-icons";
import {
  LuCoffee,
  LuCookie,
  LuCroissant,
  LuDonut,
  LuDrumstick,
  LuEggFried,
  LuFish,
  LuIceCreamCone,
  LuPizza,
  LuSalad,
  LuSandwich,
  LuSoup,
} from "react-icons/lu";
import { numberFromName } from "../domain/review.domain";

type Props = { name: string };

const foods: readonly IconType[] = [
  LuSoup,
  LuPizza,
  LuFish,
  LuEggFried,
  LuCoffee,
  LuDonut,
  LuIceCreamCone,
  LuDrumstick,
  LuCroissant,
  LuSalad,
  LuSandwich,
  LuCookie,
];

/** A little food picture for a person. The same name always gets the same one. */
export default function FoodAvatar({ name }: Props) {
  const number = numberFromName(name);
  const Food = foods[number % foods.length] ?? LuSoup;
  const isGreen = Math.floor(number / foods.length) % 2 === 0;

  return (
    // With very large text on a small phone, the name needs its room.
    <span
      aria-hidden="true"
      className={`flex size-11 shrink-0 items-center justify-center rounded-md max-[12rem]:hidden ${isGreen ? "bg-primary text-surface" : "bg-gold-bright text-ink"}`}
    >
      <Food className="size-6" />
    </span>
  );
}
