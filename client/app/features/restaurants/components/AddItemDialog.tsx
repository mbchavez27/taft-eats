import { useId, useState, type SubmitEvent } from "react";
import { flushSync } from "react-dom";
import { boxStyle } from "~/components/shared/box-style";
import { solidButtonStyle, tallSandButtonStyle } from "~/components/shared/button-style";
import Field from "~/components/shared/Field";
import { smallWindowStyle } from "~/components/shared/window-style";
import { useFormDraft } from "~/hooks/use-form-draft";
import { useModal } from "~/hooks/use-modal";
import { forgetDraft, keepDraft, readDraft } from "~/lib/draft";
import { readBox } from "~/lib/read-box";
import { foodTypes, readNewItem, type NewItemFields, type NewItemMistakes } from "../domain/menu-item.domain";
import type { MenuGroup, MenuItem } from "../domain/restaurant.domain";
import ChoiceBox from "./ChoiceBox";
import { partTitleStyle } from "./part-title-style";

type Props = {
  /** By place and person, so only they get back what they filled in. */
  draftKey: string;
  menu: readonly MenuGroup[];
  onAdd: (groupName: string, item: MenuItem) => void;
  onClose: () => void;
};

const lineStyle = `h-11 ${boxStyle}`;

/**
 * A small form to add one item to the menu. The browser's own dialog keeps the keyboard inside and
 * closes on Escape.
 */
export default function AddItemDialog({ draftKey, menu, onAdd, onClose }: Props) {
  const titleId = useId();
  const { dialogRef, close } = useModal();
  const [first] = useState(() => readDraft<NewItemFields>(draftKey));
  const { formRef, finish } = useFormDraft((typed) => keepDraft(draftKey, readFields(typed)));
  const [mistakes, setMistakes] = useState<NewItemMistakes>({});

  function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const result = readNewItem(readFields(new FormData(form)), menu);

    if (result.ok) {
      finish();
      forgetDraft(draftKey);
      onAdd(result.groupName, result.item);
      close();
      return;
    }
    flushSync(() => setMistakes(result.mistakes));
    form.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus();
  }

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby={titleId}
      onClose={onClose}
      className={`max-w-xl md:p-8 ${smallWindowStyle}`}
    >
      <h2 id={titleId} className={partTitleStyle}>
        Add an item
      </h2>
      <p className="mt-1 text-[0.9375rem] text-ink-soft">Help others see what this place serves.</p>
      <form ref={formRef} noValidate onSubmit={handleSubmit} className="mt-6 space-y-6">
        <Field label="Name" mistake={mistakes.name}>
          {(box) => <input {...box} name="name" defaultValue={first?.name} maxLength={80} autoComplete="off" className={lineStyle} />}
        </Field>
        <Field label="Price in pesos" mistake={mistakes.price}>
          {(box) => <input {...box} name="price" defaultValue={first?.price} inputMode="numeric" maxLength={10} autoComplete="off" className={lineStyle} />}
        </Field>
        <Field label="Food type" mistake={mistakes.groupName}>
          {(box) => (
            <ChoiceBox
              {...box}
              name="group"
              first={first?.groupName}
              prompt="Choose a type"
              options={menu.length > 0 ? menu.map(({ name }) => name) : foodTypes}
              otherLabel="New type"
              example="Rice meals"
              maxLength={40}
            />
          )}
        </Field>
        <Field label="Description (optional)" hint="Only if the name doesn't explain the food" mistake={mistakes.description}>
          {(box) => <input {...box} name="description" defaultValue={first?.description} maxLength={120} autoComplete="off" className={lineStyle} />}
        </Field>
        <div className="flex flex-wrap gap-3 pt-1">
          <button type="submit" className={`cursor-pointer ${solidButtonStyle}`}>
            Add to menu
          </button>
          <button type="button" onClick={close} className={`cursor-pointer ${tallSandButtonStyle}`}>
            Cancel
          </button>
        </div>
      </form>
    </dialog>
  );
}

function readFields(typed: FormData): NewItemFields {
  return {
    name: readBox(typed, "name"),
    price: readBox(typed, "price"),
    groupName: readBox(typed, "group"),
    description: readBox(typed, "description"),
  };
}
