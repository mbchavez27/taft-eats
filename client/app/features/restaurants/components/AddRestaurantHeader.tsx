import { LuBookOpen, LuCamera, LuMapPin, LuStore, LuUtensils, LuX } from "react-icons/lu";
import FoodPattern from "~/components/shared/FoodPattern";

type Props = { titleId: string; onClose: () => void };

const needed = [
  { Icon: LuCamera, words: "A photo" },
  { Icon: LuBookOpen, words: "The menu" },
  { Icon: LuUtensils, words: "One dish" },
  { Icon: LuMapPin, words: "The spot" },
];

/** What the form is for and what to have ready, on the same green band with food as an account page. */
export default function AddRestaurantHeader({ titleId, onClose }: Props) {
  return (
    <header className="relative isolate overflow-hidden bg-primary-soft px-5 pt-10 pb-8 text-center md:pt-12 md:pb-10">
      <FoodPattern hasCloseButton />
      <span aria-hidden="true" className="mx-auto flex size-16 -rotate-4 items-center justify-center rounded-md border-4 border-surface bg-primary text-surface max-[12rem]:hidden md:size-20">
        <LuStore className="size-8 md:size-10" />
      </span>
      {/* The window starts here, so the banner shows first and phones keep their keyboard away. */}
      <h2 id={titleId} tabIndex={-1} className="mt-4 text-[1.75rem] leading-tight font-bold tracking-tight text-balance outline-none md:text-4xl">
        Add a restaurant
      </h2>
      <p className="mx-auto mt-2 max-w-md text-pretty md:text-lg">Know a good place around Taft? Put it on the map for other students.</p>
      <div className="mt-6 space-y-2 text-[0.9375rem]">
        <p className="font-semibold">Have these ready</p>
        <ul className="flex flex-wrap justify-center gap-x-5 gap-y-2">
          {needed.map(({ Icon, words }) => (
            <li key={words} className="flex items-center gap-1.5">
              <Icon aria-hidden="true" className="size-4 shrink-0 text-primary" />
              {words}
            </li>
          ))}
        </ul>
      </div>
      <button
        type="button"
        aria-label="Close"
        onClick={onClose}
        className="absolute top-2 right-2 flex size-11 cursor-pointer items-center justify-center rounded-md bg-primary-soft outline-primary transition-colors hover:bg-surface active:opacity-70"
      >
        <LuX aria-hidden="true" className="size-6" />
      </button>
    </header>
  );
}
