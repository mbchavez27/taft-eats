import { formatPeso, type MenuGroup } from "../domain/restaurant.domain";
import { partTitleStyle } from "./part-title-style";

type Props = { menu: readonly MenuGroup[] };

/** Everything a place serves, like a printed menu. Each group reads straight down, with prices lined up on the right. */
export default function MenuList({ menu }: Props) {
  if (menu.length === 0) return <p className="text-ink-soft">The prices are only in the pictures for now.</p>;

  return (
    // The line and title set it apart from the pictures above.
    <div className="@container border-t border-line pt-10 md:pt-12 md:text-lg">
      <h3 className={partTitleStyle}>Dishes and prices</h3>
      {/* The space below each group is padding, as Safari moves a margin to the top of the next column. The last one is taken back here. */}
      <div className="mt-6 -mb-10 gap-x-16 has-[>:only-child]:mb-0 md:mt-8 md:-mb-12 md:columns-2 md:has-[>:only-child]:mb-0 xl:gap-x-20">
        {menu.map((group) => (
          // A lone group may split, so it fills both columns.
          <section key={group.name} className="not-only:break-inside-avoid not-only:pb-10 md:not-only:pb-12">
            <div className="flex flex-wrap items-baseline justify-between gap-x-4 break-after-avoid border-b-2 border-primary/30 pb-3">
              <h4 className="text-lg font-bold tracking-tight text-primary md:text-xl">{group.name}</h4>
              <p className="text-sm text-ink-soft tabular-nums md:text-base">
                {group.items.length} {group.items.length === 1 ? "item" : "items"}
              </p>
            </div>
            <ul className="mt-4 md:mt-5">
              {group.items.map((item) => (
                <li key={item.name} className="break-inside-avoid not-last:pb-6 md:not-last:pb-7">
                  <div className="flex flex-wrap items-baseline gap-x-2 @min-[12rem]:flex-nowrap md:gap-x-3">
                    <p className="min-w-0 font-medium text-pretty wrap-break-word">{item.name}</p>
                    {/* Dots lead the eye from the dish to its price. With very large text on a phone, the name needs their room. */}
                    <span aria-hidden="true" className="hidden min-w-4 flex-1 border-b-2 border-dotted border-ink-soft/30 @min-[12rem]:block" />
                    <p className="ml-auto shrink-0 font-semibold tabular-nums">{formatPeso(item.price)}</p>
                  </div>
                  {item.description && (
                    // The space on the right keeps it from running under the price.
                    <p className="mt-1 text-sm leading-normal text-pretty text-ink-soft md:text-base md:leading-normal @min-[12rem]:pr-20">{item.description}</p>
                  )}
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>
    </div>
  );
}
