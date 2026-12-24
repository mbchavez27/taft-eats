import { useId, useState, type SubmitEvent } from "react";
import { LuChevronDown } from "react-icons/lu";
import { solidButtonStyle, tallSandButtonStyle } from "~/components/shared/button-style";
import { smallWindowStyle } from "~/components/shared/window-style";
import { useModal } from "~/hooks/use-modal";
import { readNewItem, type NewItemMistakes } from "../domain/menu-item.domain";
import type { MenuGroup, MenuItem } from "../domain/restaurant.domain";
import { boxStyle } from "./box-style";
import Field from "./Field";
import { partTitleStyle } from "./part-title-style";

type Props = {
  menu: readonly MenuGroup[];
  onAdd: (groupName: string, item: MenuItem) => void;
  onClose: () => void;
};

/** Longer than any group name can be, so it never stands for a real group. */
const newGroup = "new group".padEnd(60);

const lineStyle = `h-11 ${boxStyle}`;

/**
 * A small form to add one item to the menu. The browser's own dialog keeps the keyboard inside and
 * closes on Escape.
 */
export default function AddItemDialog({ menu, onAdd, onClose }: Props) {
  const titleId = useId();
  const dialogRef = useModal();
  const [mistakes, setMistakes] = useState<NewItemMistakes>({});
  const [choice, setChoice] = useState(menu.length === 0 ? newGroup : "");
  const isNewGroup = choice === newGroup;

  function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const typed = new FormData(form);
    function read(box: string): string {
      const text = typed.get(box);
      return typeof text === "string" ? text : "";
    }
    const result = readNewItem(
      {
        name: read("name"),
        price: read("price"),
        groupName: isNewGroup ? read("newGroup") : choice,
        description: read("description"),
      },
      menu,
    );

    if (result.ok) {
      onAdd(result.groupName, result.item);
      dialogRef.current?.close();
      return;
    }
    setMistakes(result.mistakes);
    const { name, price } = result.mistakes;
    const firstWrong = name ? "name" : price ? "price" : isNewGroup ? "newGroup" : "group";
    form.querySelector<HTMLElement>(`[name="${firstWrong}"]`)?.focus();
  }

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby={titleId}
      onClose={onClose}
      className={`max-w-md ${smallWindowStyle}`}
    >
      <h2 id={titleId} className={partTitleStyle}>
        Add an item
      </h2>
      <p className="mt-1 text-[0.9375rem] text-ink-soft">Only a preview for now. It disappears when you reload.</p>
      <form noValidate onSubmit={handleSubmit} className="mt-5 space-y-5">
        <Field label="Name" mistake={mistakes.name}>
          {(box) => <input {...box} name="name" maxLength={80} autoComplete="off" className={lineStyle} />}
        </Field>
        <Field label="Price in pesos" mistake={mistakes.price}>
          {(box) => <input {...box} name="price" inputMode="numeric" maxLength={10} autoComplete="off" className={lineStyle} />}
        </Field>
        {menu.length > 0 && (
          <Field label="Group" mistake={isNewGroup ? undefined : mistakes.groupName}>
            {(box) => (
              <div className="relative">
                <select
                  {...box}
                  name="group"
                  value={choice}
                  onChange={(event) => setChoice(event.target.value)}
                  className={`cursor-pointer appearance-none pr-10 ${lineStyle}`}
                >
                  <option value="" disabled>
                    Choose a group
                  </option>
                  {menu.map(({ name }) => (
                    <option key={name} value={name}>
                      {name}
                    </option>
                  ))}
                  <option value={newGroup}>New group</option>
                </select>
                <LuChevronDown aria-hidden="true" className="pointer-events-none absolute top-1/2 right-3 size-4 -translate-y-1/2" />
              </div>
            )}
          </Field>
        )}
        {isNewGroup && (
          <Field label="Name of the new group" hint="Such as Rice meals or Drinks" mistake={mistakes.groupName}>
            {(box) => <input {...box} name="newGroup" maxLength={40} autoComplete="off" className={lineStyle} />}
          </Field>
        )}
        <Field label="Description (optional)" hint="Only if the name doesn't explain the food">
          {(box) => <input {...box} name="description" maxLength={120} autoComplete="off" className={lineStyle} />}
        </Field>
        <div className="flex flex-wrap gap-3 pt-1">
          <button type="submit" className={`cursor-pointer ${solidButtonStyle}`}>
            Add to menu
          </button>
          <button type="button" onClick={() => dialogRef.current?.close()} className={`cursor-pointer ${tallSandButtonStyle}`}>
            Cancel
          </button>
        </div>
      </form>
    </dialog>
  );
}
