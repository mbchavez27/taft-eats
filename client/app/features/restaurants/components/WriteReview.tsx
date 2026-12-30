import { useRef, useState } from "react";
import { LuPencil } from "react-icons/lu";
import { lineButtonStyle } from "~/components/shared/button-style";
import FoodAvatar from "~/components/shared/FoodAvatar";
import { finishErrand, SignInDialog, useAccount, useErrand } from "~/features/account";
import { forgetDraft, keepDraft, readDraft } from "~/lib/draft";
import type { NewReviewFields } from "../domain/new-review.domain";
import type { Restaurant } from "../domain/restaurant.domain";
import type { Review } from "../domain/review.domain";
import { partTitleStyle } from "./part-title-style";
import StarButtons from "./StarButtons";
import Stars from "./Stars";
import WriteReviewDialog from "./WriteReviewDialog";

type Props = {
  restaurant: Pick<Restaurant, "id" | "name">;
  isFirst: boolean;
  /** What the person who is signed in wrote before. */
  yours?: Review;
};

/** Looks like a box to type in, with five stars. Both start a review. Asks people to sign in first. Later it shows their own review. */
export default function WriteReview({ restaurant, isFirst, yours }: Props) {
  const { id, name } = restaurant;
  const account = useAccount();
  const errand = useErrand("review");
  const boxRef = useRef<HTMLDivElement>(null);
  const [opened, setOpened] = useState<Readonly<{ stars?: number }>>();
  /** What they chose in the window, for when their session ends before they post. */
  const [chosenStars, setChosenStars] = useState<number>();
  const [news, setNews] = useState("");
  // After signing in, it goes on with the stars they had tapped, and stays open if their session ends.
  if (account && errand && !opened) setOpened({ stars: errand.stars });
  const draftKey = `review/${id}/${account?.id}`;
  const draft = opened && account && readDraft<NewReviewFields>(draftKey);

  function handleClose() {
    const stars = opened?.stars ?? 0;
    setOpened(undefined);
    setChosenStars(undefined);
    finishErrand();
    // Safari doesn't return to a button that was tapped. The words come first, then the stars. After
    // posting, only "Edit" is left.
    const buttons = boxRef.current?.querySelectorAll("button");
    (buttons?.[stars] ?? buttons?.[0])?.focus({ preventScroll: true });
  }

  return (
    <div>
      <h3 className={partTitleStyle}>{yours ? "Your review" : "Been here?"}</h3>
      <div
        ref={boxRef}
        className={`mt-5 rounded-md border border-ink-soft/35 md:mt-6 ${yours ? "" : "transition-colors duration-200 hover:border-primary md:flex md:items-stretch"}`}
      >
        {yours ? (
          <div className="flex flex-wrap items-center gap-x-4 gap-y-3 p-4 md:px-5">
            <FoodAvatar name={yours.author} />
            <div className="min-w-0 flex-1 basis-40">
              <Stars stars={yours.stars} className="size-5" />
              <p className="mt-1 truncate">{yours.text}</p>
            </div>
            <button
              type="button"
              aria-haspopup="dialog"
              aria-label="Edit your review"
              onClick={() => setOpened({ stars: yours.stars })}
              className={lineButtonStyle}
            >
              <LuPencil aria-hidden="true" className="size-4 shrink-0" />
              Edit
            </button>
          </div>
        ) : (
          <>
            <button
              type="button"
              aria-haspopup="dialog"
              onClick={() => setOpened({})}
              className="flex w-full min-w-0 cursor-text items-center gap-4 rounded-md p-4 text-left md:flex-1 md:px-5"
            >
              {account ? (
                <FoodAvatar name={account.name} />
              ) : (
                <span aria-hidden="true" className="flex size-11 shrink-0 items-center justify-center rounded-md bg-primary text-surface max-[12rem]:hidden">
                  <LuPencil className="size-5" />
                </span>
              )}
              <span className="min-w-0 text-pretty wrap-break-word text-ink-soft md:text-lg">
                <span className="sr-only">Write a review. </span>
                {isFirst ? `Be the first to say how the food is at ${name}.` : `How was the food at ${name}?`}
              </span>
            </button>
            <div className="mx-4 border-t border-line pt-2 pb-3 md:mx-0 md:my-3 md:flex md:items-center md:border-t-0 md:border-l md:px-5 md:py-0">
              <StarButtons onChoose={(stars) => setOpened({ stars })} />
            </div>
          </>
        )}
      </div>
      {/* Always there, so screen readers notice when it gets words. */}
      <p role="status" className="font-medium text-primary not-empty:mt-3">
        {yours && news}
      </p>
      {opened &&
        (account ? (
          <WriteReviewDialog
            restaurant={restaurant}
            isEditing={yours !== undefined}
            firstStars={opened.stars ?? draft?.stars}
            firstText={draft?.text ?? yours?.text ?? ""}
            onType={(typed) => {
              keepDraft(draftKey, typed);
              setChosenStars(typed.stars);
            }}
            onPosted={(words) => {
              forgetDraft(draftKey);
              setNews(words);
            }}
            onClose={handleClose}
          />
        ) : (
          <SignInDialog
            title="Sign in to write a review"
            reason={describeReason(chosenStars ?? opened.stars)}
            errand={{ action: "review", stars: chosenStars ?? opened.stars }}
            onClose={handleClose}
          />
        ))}
    </div>
  );
}

function describeReason(stars?: number): string {
  if (stars === undefined) return "Help other students decide where to eat.";
  return stars === 1 ? "Your star will be waiting." : `Your ${stars} stars will be waiting.`;
}
