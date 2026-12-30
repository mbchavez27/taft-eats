import { useEffect, useEffectEvent, useId, useState } from "react";
import { LuSend, LuX } from "react-icons/lu";
import { boxStyle } from "~/components/shared/box-style";
import BusyIcon from "~/components/shared/BusyIcon";
import { solidButtonStyle, tallSandButtonStyle, tiltIconStyle } from "~/components/shared/button-style";
import Field from "~/components/shared/Field";
import FormProblem from "~/components/shared/FormProblem";
import { closeButtonStyle, windowStyle } from "~/components/shared/window-style";
import { useModal } from "~/hooks/use-modal";
import { useServerForm } from "~/hooks/use-server-form";
import { describeLength, readNewReview, type NewReviewFields } from "../domain/new-review.domain";
import { addressOfRestaurant } from "../domain/restaurant-page.domain";
import type { Restaurant } from "../domain/restaurant.domain";
import { partTitleStyle } from "./part-title-style";
import StarPicker from "./StarPicker";

type Props = {
  restaurant: Pick<Restaurant, "id" | "name">;
  isEditing: boolean;
  /** Absent when someone started with the words. */
  firstStars?: number;
  firstText: string;
  onType: (typed: NewReviewFields) => void;
  /** Once everyone can see it, with words that say so. */
  onPosted: (news: string) => void;
  onClose: () => void;
};

/** The stars and a few words about a place. A click outside doesn't close it, because people are typing. */
export default function WriteReviewDialog({ restaurant, isEditing, firstStars, firstText, onType, onPosted, onClose }: Props) {
  const titleId = useId();
  const { dialogRef, close } = useModal();
  const [stars, setStars] = useState(firstStars);
  const [text, setText] = useState(firstText);
  /** By the time it is posted, there always is one. */
  const [news] = useState(isEditing ? "Your changes are in." : "Thanks! Your review is in.");
  const { formRef, mistakes, problem, isBusy, isDone, handleSubmit, forgive } = useServerForm(`${addressOfRestaurant(restaurant.id)}/review`, () => {
    const result = readNewReview({ stars, text });
    return result.ok ? {} : result.mistakes;
  });
  const finish = useEffectEvent(() => {
    onPosted(news);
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
      className={`h-dvh max-h-none w-full max-w-none bg-page md:h-fit md:max-h-[calc(100dvh-2rem)] md:max-w-xl md:rounded-md ${windowStyle}`}
    >
      <div className="flex items-start justify-between gap-4 border-b border-line px-5 pt-4 pb-4 md:px-8 md:pt-6">
        <div className="min-w-0">
          <h2 id={titleId} className={partTitleStyle}>
            Your review
          </h2>
          <p className="mt-0.5 text-[0.9375rem] wrap-break-word text-ink-soft">{restaurant.name}</p>
        </div>
        <button type="button" aria-label="Close" onClick={close} className={closeButtonStyle}>
          <LuX aria-hidden="true" className="size-6" />
        </button>
      </div>
      <form ref={formRef} noValidate method="post" onSubmit={handleSubmit} className="space-y-6 px-5 pt-6 pb-8 md:px-8">
        <StarPicker
          stars={stars}
          mistake={mistakes.stars}
          onChange={(choice) => {
            setStars(choice);
            onType({ stars: choice, text });
            forgive("stars");
          }}
        />
        <Field label="What should other students know?" hint={describeLength(text) ?? "The food, the price or the wait."} mistake={mistakes.text}>
          {(box) => (
            <textarea
              {...box}
              name="text"
              rows={5}
              value={text}
              onChange={(event) => {
                setText(event.target.value);
                forgive("text");
                onType({ stars, text: event.target.value });
              }}
              className={`min-h-28 resize-y py-2.5 leading-relaxed ${boxStyle}`}
            />
          )}
        </Field>
        <FormProblem isBusy={isBusy}>{problem}</FormProblem>
        <div>
          <div className="flex flex-wrap gap-3">
            <button type="submit" className={`cursor-pointer ${solidButtonStyle}`}>
              <BusyIcon isBusy={isBusy}>
                <LuSend aria-hidden="true" className={tiltIconStyle} />
              </BusyIcon>
              Post review
            </button>
            <button type="button" onClick={close} className={`cursor-pointer ${tallSandButtonStyle}`}>
              Cancel
            </button>
          </div>
        </div>
      </form>
    </dialog>
  );
}
