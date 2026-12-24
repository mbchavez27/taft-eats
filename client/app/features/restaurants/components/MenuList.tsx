import { formatPeso, type MenuGroup } from "../domain/restaurant.domain";
import { partTitleStyle } from "./part-title-style";

type Props = { menu: readonly MenuGroup[] };

/** Everything a place serves. Names on the left, prices lined up on the right. */
export default function MenuList({ menu }: Props) {
  if (menu.length === 0) return <p className="text-ink-soft">The prices are only in the pictures for now.</p>;

  return (
    // The line and title set it apart from the pictures above.
    <div className="border-t border-line pt-10 md:pt-12 md:text-lg">
      <h3 className={partTitleStyle}>Dishes and prices</h3>
      <div className="mt-6 space-y-10 md:mt-8 md:space-y-12">
        {menu.map((group) => (
          <section key={group.name}>
            <h4 className="text-lg font-semibold text-primary md:text-xl">{group.name}</h4>
            <ul className="mt-2 grid grid-cols-1 gap-x-16 md:grid-cols-2 xl:gap-x-20">
              {group.items.map((item) => (
                <li key={item.name} className="flex justify-between gap-6 border-b border-line py-4">
                  <div className="min-w-0">
                    <p className="wrap-break-word">{item.name}</p>
                    {item.description && <p className="mt-1 text-sm text-ink-soft md:text-base">{item.description}</p>}
                  </div>
                  <p className="shrink-0 font-semibold tabular-nums">{formatPeso(item.price)}</p>
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>
    </div>
  );
}
