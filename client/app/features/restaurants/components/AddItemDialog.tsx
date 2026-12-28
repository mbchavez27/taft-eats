import { useEffect, useEffectEvent, useId, useRef, useState } from "react";
import { LuPlus } from "react-icons/lu";
import { boxStyle } from "~/components/shared/box-style";
import BusyIcon from "~/components/shared/BusyIcon";
import { solidButtonStyle, tallSandButtonStyle, tiltIconStyle } from "~/components/shared/button-style";
import Field from "~/components/shared/Field";
import FormProblem from "~/components/shared/FormProblem";
import { smallWindowStyle } from "~/components/shared/window-style";
import { useFormDraft } from "~/hooks/use-form-draft";
import { useModal } from "~/hooks/use-modal";
import { useServerForm } from "~/hooks/use-server-form";
import { forgetDraft, keepDraft, readDraft } from "~/lib/draft";
import { readBox } from "~/lib/read-box";
import { foodTypes, readNewItem, type NewItemFields } from "../domain/menu-item.domain";
import { addressOfRestaurant } from "../domain/restaurant-page.domain";
import type { MenuGroup } from "../domain/restaurant.domain";
import ChoiceBox from "./ChoiceBox";
import { partTitleStyle } from "./part-title-style";

type Props = {
  restaurantId: string;
  /** Only they get back what they filled in before. */
  personId: string;
  menu: readonly MenuGroup[];
  /** Once it is on the menu, with words that say so. */
  onAdded: (news: string) => void;
  onClose: () => void;
};

const lineStyle = `h-11 ${boxStyle}`;

/**
 * A small form to add one item to the menu. The browser's own dialog keeps the keyboard inside and
 * closes on Escape.
 */
export default function AddItemDialog({ restaurantId, personId, menu, onAdded, onClose }: Props) {
  const titleId = useId();
  const { dialogRef, close } = useModal();
  const draftKey = `item/${restaurantId}/${personId}`;
  const [first] = useState(() => readDraft<NewItemFields>(draftKey));
  const news = useRef("");
  const { formRef, mistakes, problem, isBusy, isDone, handleSubmit } = useServerForm(`${addressOfRestaurant(restaurantId)}/dishes`, (typed) => {
    const result = readNewItem(readFields(typed), menu);
    if (!result.ok) return result.mistakes;
    news.current = `Added ${result.item.name} to ${result.groupName}.`;
    return {};
  });
  const stopDraft = useFormDraft(formRef, (typed) => keepDraft(draftKey, readFields(typed)));
  const finish = useEffectEvent(() => {
    stopDraft();
    forgetDraft(draftKey);
    onAdded(news.current);
    close();
  });

  useEffect(() => {
    if (isDone) finish();
  }, [isDone]);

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
      <form ref={formRef} noValidate method="post" onSubmit={handleSubmit} className="mt-6 space-y-6">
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
              name="groupName"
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
        <FormProblem isBusy={isBusy}>{problem}</FormProblem>
        <div className="flex flex-wrap gap-3 pt-1">
          <button type="submit" className={`cursor-pointer ${solidButtonStyle}`}>
            <BusyIcon isBusy={isBusy}>
              <LuPlus aria-hidden="true" className={tiltIconStyle} />
            </BusyIcon>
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
    groupName: readBox(typed, "groupName"),
    description: readBox(typed, "description"),
  };
}
