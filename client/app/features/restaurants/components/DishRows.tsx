import { useRef, useState } from "react";
import { flushSync } from "react-dom";
import { LuPlus, LuX } from "react-icons/lu";
import { boxStyle } from "~/components/shared/box-style";
import { lineButtonStyle } from "~/components/shared/button-style";
import Field from "~/components/shared/Field";
import { foodTypes, type NewItemMistakes } from "../domain/menu-item.domain";
import ChoiceBox from "./ChoiceBox";

type Props = { mistakes?: readonly (NewItemMistakes | undefined)[] };

const maxRows = 10;
const lineStyle = `h-11 ${boxStyle}`;

/** The rows as typed, from top to bottom. */
export function readDishRows(typed: FormData) {
  const textsOf = (name: string) => typed.getAll(name).filter((value) => typeof value === "string");
  const types = textsOf("dishType");
  const prices = textsOf("dishPrice");
  return textsOf("dishName").map((name, index) => ({ name, type: types[index] ?? "", price: prices[index] ?? "" }));
}

/** The first dishes of a menu, each with its food type and price. */
export default function DishRows({ mistakes }: Props) {
  const listRef = useRef<HTMLUListElement>(null);
  const [rows, setRows] = useState<readonly number[]>([0]);

  function focusName(index: number) {
    listRef.current?.querySelectorAll<HTMLElement>('[name="dishName"]')[index]?.focus();
  }

  function handleAdd() {
    flushSync(() => setRows([...rows, Math.max(...rows) + 1]));
    focusName(rows.length);
  }

  function handleRemove(index: number) {
    flushSync(() => setRows(rows.filter((_, other) => other !== index)));
    // The button is gone, so continue at the row above.
    focusName(Math.max(0, index - 1));
  }

  return (
    <div>
      <ul ref={listRef} className="space-y-7 lg:space-y-8">
        {rows.map((row, index) => (
          <DishRow
            key={row}
            number={rows.length > 1 ? index + 1 : undefined}
            mistakes={mistakes?.[index]}
            onRemove={() => handleRemove(index)}
          />
        ))}
      </ul>
      {rows.length < maxRows && (
        <button type="button" onClick={handleAdd} className={`mt-4 ${lineButtonStyle}`}>
          <LuPlus aria-hidden="true" className="size-4 shrink-0" />
          Add another dish
        </button>
      )}
    </div>
  );
}

type RowProps = {
  /** Absent for the only one, which has to stay. */
  number?: number;
  mistakes?: NewItemMistakes;
  onRemove: () => void;
};

function DishRow({ number, mistakes, onRemove }: RowProps) {
  const suffix = number === undefined ? "" : ` ${number}`;

  return (
    <li className="relative grid grid-cols-1 gap-x-4 gap-y-4 min-[20rem]:grid-cols-[minmax(0,1fr)_6.5rem] sm:grid-cols-[minmax(0,1fr)_minmax(0,1fr)_7rem] lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)_9rem] lg:gap-x-6">
      <div className="min-[20rem]:col-span-2 sm:col-span-1">
        <Field label={`Dish${suffix}`} mistake={mistakes?.name}>
          {(box) => <input {...box} name="dishName" maxLength={80} autoComplete="off" className={lineStyle} />}
        </Field>
      </div>
      <Field label={`Food type${suffix}`} mistake={mistakes?.groupName}>
        {(box) => (
          <ChoiceBox {...box} name="dishType" prompt="Choose a type" options={foodTypes} otherLabel="Other type" example="Sizzling plates" maxLength={40} />
        )}
      </Field>
      <Field label={`Price${suffix}`} hint="In pesos" mistake={mistakes?.price}>
        {(box) => <input {...box} name="dishPrice" inputMode="numeric" maxLength={10} autoComplete="off" className={lineStyle} />}
      </Field>
      {number !== undefined && (
        <button
          type="button"
          aria-label={`Remove dish ${number}`}
          onClick={onRemove}
          className="absolute -top-2.5 -right-3 flex size-11 cursor-pointer items-center justify-center rounded-md text-ink-soft transition-colors hover:text-ink active:opacity-70"
        >
          <LuX aria-hidden="true" className="size-5" />
        </button>
      )}
    </li>
  );
}
