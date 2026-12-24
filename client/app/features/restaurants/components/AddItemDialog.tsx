import { useId, useLayoutEffect, useRef, useState, type ReactNode, type SubmitEvent } from "react";
import { LuChevronDown, LuCircleAlert } from "react-icons/lu";
import { solidButtonStyle, tallSandButtonStyle } from "~/components/shared/button-style";
import { readNewItem, type NewItemMistakes } from "../domain/menu-item.domain";
import type { MenuGroup, MenuItem } from "../domain/restaurant.domain";
import { partTitleStyle } from "./part-title-style";

type Props = {
  menu: readonly MenuGroup[];
  onAdd: (groupName: string, item: MenuItem) => void;
  onClose: () => void;
};

/** Longer than any group name can be, so it never stands for a real group. */
const newGroup = "new group".padEnd(60);

// Text stays at 16px, or iPhones zoom in on the box.
const boxStyle =
  "block h-11 w-full rounded-md border border-ink-soft/70 bg-surface px-3 text-base text-ink outline-offset-2 outline-primary aria-invalid:border-2 aria-invalid:border-ink";

/**
 * A small form to add one item to the menu. The browser's own dialog keeps the keyboard inside and
 * closes on Escape.
 */
export default function AddItemDialog({ menu, onAdd, onClose }: Props) {
  const titleId = useId();
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [mistakes, setMistakes] = useState<NewItemMistakes>({});
  const [choice, setChoice] = useState(menu.length === 0 ? newGroup : "");
  const isNewGroup = choice === newGroup;

  useLayoutEffect(() => {
    if (!dialogRef.current?.open) dialogRef.current?.showModal();
  }, []);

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
      className="m-auto max-h-[calc(100dvh-2rem)] w-[calc(100%-2rem)] max-w-md overflow-y-auto overscroll-contain rounded-md bg-surface p-5 text-base text-ink transition-opacity duration-200 backdrop:bg-black/50 starting:open:opacity-0 md:p-6"
    >
      <h2 id={titleId} className={partTitleStyle}>
        Add an item
      </h2>
      <p className="mt-1 text-[0.9375rem] text-ink-soft">Only a preview for now. It disappears when you reload.</p>
      <form noValidate onSubmit={handleSubmit} className="mt-5 space-y-5">
        <Field label="Name" mistake={mistakes.name}>
          {(box) => <input {...box} name="name" maxLength={80} autoComplete="off" className={boxStyle} />}
        </Field>
        <Field label="Price in pesos" mistake={mistakes.price}>
          {(box) => <input {...box} name="price" inputMode="numeric" maxLength={10} autoComplete="off" className={boxStyle} />}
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
                  className={`cursor-pointer appearance-none pr-10 ${boxStyle}`}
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
            {(box) => <input {...box} name="newGroup" maxLength={40} autoComplete="off" className={boxStyle} />}
          </Field>
        )}
        <Field label="Description (optional)" hint="Only if the name doesn't explain the food">
          {(box) => <input {...box} name="description" maxLength={120} autoComplete="off" className={boxStyle} />}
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

type Box = { id: string; "aria-invalid": boolean; "aria-describedby": string | undefined };

type FieldProps = { label: string; hint?: string; mistake?: string; children: (box: Box) => ReactNode };

/** A label above a box, with a hint or what to fix below. */
function Field({ label, hint, mistake, children }: FieldProps) {
  const id = useId();
  const note = mistake ?? hint;

  return (
    <div>
      <label htmlFor={id} className="mb-1.5 block font-medium">
        {label}
      </label>
      {children({ id, "aria-invalid": mistake !== undefined, "aria-describedby": note && `${id}-note` })}
      {note && (
        <p id={`${id}-note`} className={`mt-1.5 flex gap-1.5 text-sm ${mistake ? "font-medium" : "text-ink-soft"}`}>
          {mistake && <LuCircleAlert aria-hidden="true" className="mt-0.5 size-4 shrink-0" />}
          {note}
        </p>
      )}
    </div>
  );
}
