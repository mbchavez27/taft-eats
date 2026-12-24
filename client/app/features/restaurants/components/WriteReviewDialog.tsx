import { useId, useState, type SubmitEvent } from "react";
import { LuX } from "react-icons/lu";
import { solidButtonStyle, tallSandButtonStyle } from "~/components/shared/button-style";
import { closeButtonStyle, windowStyle } from "~/components/shared/window-style";
import { useModal } from "~/hooks/use-modal";
import { describeLength, readNewReview, type NewReviewMistakes } from "../domain/new-review.domain";
import { boxStyle } from "./box-style";
import Field from "./Field";
import { partTitleStyle } from "./part-title-style";
import StarPicker from "./StarPicker";

type Props = {
  placeName: string;
  /** Absent when someone started with the words. */
  firstStars?: number;
  firstText: string;
  onType: (text: string) => void;
  onPost: (stars: number, text: string) => void;
  onClose: () => void;
};

/** The stars and a few words about a place. A click outside doesn't close it, because people are typing. */
export default function WriteReviewDialog({ placeName, firstStars, firstText, onType, onPost, onClose }: Props) {
  const titleId = useId();
  const dialogRef = useModal();
  const [stars, setStars] = useState(firstStars);
  const [text, setText] = useState(firstText);
  const [mistakes, setMistakes] = useState<NewReviewMistakes>({});

  function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    const result = readNewReview({ stars, text });
    if (result.ok) {
      onPost(result.stars, result.text);
      dialogRef.current?.close();
      return;
    }
    setMistakes(result.mistakes);
    event.currentTarget.querySelector<HTMLElement>(result.mistakes.stars ? "input" : "textarea")?.focus();
  }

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
          <p className="mt-0.5 text-[0.9375rem] wrap-break-word text-ink-soft">{placeName}</p>
        </div>
        <button type="button" aria-label="Close" onClick={() => dialogRef.current?.close()} className={closeButtonStyle}>
          <LuX aria-hidden="true" className="size-6" />
        </button>
      </div>
      <form noValidate onSubmit={handleSubmit} className="space-y-6 px-5 pt-6 pb-8 md:px-8">
        <StarPicker
          stars={stars}
          mistake={mistakes.stars}
          onChange={(choice) => {
            setStars(choice);
            setMistakes({ text: mistakes.text });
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
                setMistakes({ stars: mistakes.stars });
                onType(event.target.value);
              }}
              className={`min-h-28 resize-y py-2.5 leading-relaxed ${boxStyle}`}
            />
          )}
        </Field>
        <div>
          <div className="flex flex-wrap gap-3">
            <button type="submit" className={`cursor-pointer ${solidButtonStyle}`}>
              Post review
            </button>
            <button type="button" onClick={() => dialogRef.current?.close()} className={`cursor-pointer ${tallSandButtonStyle}`}>
              Cancel
            </button>
          </div>
          <p className="mt-4 text-sm text-ink-soft">Only a preview for now. It disappears when you reload.</p>
        </div>
      </form>
    </dialog>
  );
}
