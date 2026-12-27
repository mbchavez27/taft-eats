import type { ReactNode } from "react";
import type { IconType } from "react-icons";
import { LuClock, LuFootprints, LuSignpost } from "react-icons/lu";
import { describeWeek } from "../domain/hours.domain";
import { describePlace, walksFrom, type Landmark } from "../domain/landmark.domain";
import { type Restaurant } from "../domain/restaurant.domain";
import DirectionsLinks from "./DirectionsLinks";
import { partTitleStyle } from "./part-title-style";

type Props = { restaurant: Restaurant; landmarks: readonly Landmark[]; map: ReactNode; route: ReactNode; isTooFarToWalk: boolean };

/** Where a place is, how to find it and how long the walk is, beside a map. */
export default function GettingThere({ restaurant, landmarks, map, route, isTooFarToWalk }: Props) {
  const { address, whereToLook, location } = restaurant;
  const whereabouts = describePlace(restaurant, landmarks);
  const walks = walksFrom(restaurant, landmarks);

  return (
    <div>
      <h3 className={partTitleStyle}>Getting there</h3>
      {/* On phones the map comes right after the name of the place, with the way there under it. */}
      <div className="mt-5 grid grid-cols-1 gap-x-16 gap-y-6 md:mt-6 lg:grid-cols-[2fr_3fr] lg:grid-rows-[auto_auto_auto_1fr] xl:gap-x-20">
        <div>
          {whereabouts && <p className="text-2xl leading-tight font-bold tracking-tight text-pretty text-primary">{whereabouts}</p>}
          {address && <p className="mt-1.5 text-ink-soft md:text-lg">{address}</p>}
        </div>
        <div className="lg:col-start-2 lg:row-span-4 lg:row-start-1">{map}</div>
        <div className="lg:row-start-3">{route}</div>
        <dl className="divide-y divide-line border-y border-line lg:row-start-2 md:text-lg">
          {whereToLook && (
            <Detail label="Find it" Icon={LuSignpost}>
              {whereToLook}
            </Detail>
          )}
          <Detail label="Hours" Icon={LuClock}>
            <p className={restaurant.isOpen ? "font-semibold text-primary" : "font-semibold"}>{restaurant.hoursText}</p>
            <ul className="mt-1.5 space-y-1.5">
              {describeWeek(restaurant.hours).map(({ days, times }) => (
                <li key={days} className="flex flex-wrap justify-between gap-x-4">
                  <span>{days}</span>
                  <span className="text-ink-soft tabular-nums">{times}</span>
                </li>
              ))}
            </ul>
          </Detail>
          {walks.length > 0 && (
            <Detail label="On foot" Icon={LuFootprints}>
              <ul className="space-y-1.5">
                {walks.map(({ landmark, minutes }) => (
                  <li key={landmark.id} className="flex flex-wrap justify-between gap-x-4">
                    <span>
                      <span className="sr-only">From </span>
                      {landmark.name}
                    </span>
                    <span className="text-ink-soft tabular-nums">{minutes} min</span>
                  </li>
                ))}
              </ul>
            </Detail>
          )}
        </dl>
        {/* These are for walking. */}
        {!isTooFarToWalk && <DirectionsLinks location={location} />}
      </div>
    </div>
  );
}

function Detail({ label, Icon, children }: { label: string; Icon: IconType; children: ReactNode }) {
  return (
    <div className="grid grid-cols-[7rem_1fr] gap-x-4 gap-y-1 py-4 max-[20rem]:grid-cols-1">
      <dt className="flex items-center gap-2.5 self-start font-semibold">
        <Icon aria-hidden="true" className="size-5 shrink-0 text-primary" />
        {label}
      </dt>
      <dd className="min-w-0 text-pretty wrap-break-word">{children}</dd>
    </div>
  );
}
