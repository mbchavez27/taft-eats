import type { ReactNode } from "react";
import { LuStar } from "react-icons/lu";
import FoodAvatar from "~/components/shared/FoodAvatar";
import FoodPattern from "~/components/shared/FoodPattern";
import type { Account } from "../hooks/use-account";
import SchoolBadge from "./SchoolBadge";

/** What someone did here, in numbers. */
type ProfileNumbers = Readonly<{
  reviews: number;
  /** Absent without reviews. */
  averageStars?: number;
  dishes: number;
  restaurants: number;
}>;

export type ProfileHeaderProps = {
  /** Only what everyone may see. */
  person: Pick<Account, "name" | "school" | "bio">;
  numbers: ProfileNumbers;
  /** Buttons, only on your own page. */
  actions?: ReactNode;
};

/** Who someone is, in the middle of a soft green band from edge to edge, with faint food behind it. */
export default function ProfileHeader({ person, numbers, actions }: ProfileHeaderProps) {
  const { reviews, averageStars, dishes, restaurants } = numbers;

  return (
    <header className="relative isolate overflow-hidden bg-primary-soft">
      <FoodPattern />
      <div className="page-container flex flex-col items-center py-12 text-center [view-transition-name:account-profile] md:py-16">
        <span className="-rotate-4 rounded-md border-4 border-surface transition-transform duration-300 hover:rotate-0 max-[12rem]:hidden">
          <FoodAvatar name={person.name} isLarge />
        </span>
        <h1 className="mt-5 max-w-3xl text-3xl leading-tight font-bold tracking-tight text-balance wrap-anywhere md:text-5xl md:leading-[1.1]">
          {person.name}
        </h1>
        {person.school && (
          <p className="mt-2.5 -ml-1.5">
            <SchoolBadge school={person.school} />
          </p>
        )}
        {person.bio && <p className="mt-4 max-w-prose text-pretty wrap-anywhere md:text-lg">{person.bio}</p>}
        {reviews + dishes + restaurants > 0 && (
          <dl className="mt-6 flex divide-x divide-primary/25">
            <BigNumber label={reviews === 1 ? "Review" : "Reviews"}>{reviews}</BigNumber>
            {averageStars !== undefined && (
              <BigNumber label="Average">
                {averageStars.toFixed(1)}
                <LuStar aria-hidden="true" className="size-5 fill-current text-gold" />
                <span className="sr-only"> stars</span>
              </BigNumber>
            )}
            <BigNumber label={dishes === 1 ? "Dish" : "Dishes"}>{dishes}</BigNumber>
            <BigNumber label={restaurants === 1 ? "Place" : "Places"}>{restaurants}</BigNumber>
          </dl>
        )}
        {actions && <div className="mt-7 flex flex-wrap justify-center gap-3">{actions}</div>}
      </div>
    </header>
  );
}

function BigNumber({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="flex flex-col-reverse px-2.5 min-[22.5rem]:px-4 md:px-7">
      <dt className="text-sm text-ink-soft">{label}</dt>
      <dd className="flex items-center justify-center gap-1 text-2xl font-bold tabular-nums md:text-3xl">{children}</dd>
    </div>
  );
}
