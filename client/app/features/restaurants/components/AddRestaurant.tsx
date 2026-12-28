import { lazy, Suspense, useRef, useState, type ComponentType } from "react";
import { LuPlus } from "react-icons/lu";
import { lineButtonStyle } from "~/components/shared/button-style";
import { finishErrand, SignInDialog, useAccount, useErrand } from "~/features/account";
import type { AddedRestaurant } from "~/lib/form-answer";
import type { Landmark } from "../domain/landmark.domain";
import type { Restaurant } from "../domain/restaurant.domain";
import type { AddRestaurantDialogProps } from "./AddRestaurantDialog";
import AddRestaurantMissing from "./AddRestaurantMissing";

// Few people add a place, so nobody else downloads the form.
const AddRestaurantDialog = lazy<ComponentType<AddRestaurantDialogProps>>(() =>
  import("./AddRestaurantDialog").catch(() => ({ default: AddRestaurantMissing })),
);

type Props = {
  /** Every place, also the ones a filter hides. */
  restaurants: readonly Restaurant[];
  landmarks: readonly Landmark[];
  /** Once everyone can see it. */
  onAdded: (restaurant: AddedRestaurant) => void;
};

/** The button for a place that is missing, and its form. Asks people to sign in first. */
export default function AddRestaurant({ restaurants, landmarks, onAdded }: Props) {
  const buttonRef = useRef<HTMLButtonElement>(null);
  const account = useAccount();
  const errand = useErrand("restaurant");
  const [isOpen, setIsOpen] = useState(false);
  // After signing in, it goes on by itself, and stays open if their session ends.
  if (account && errand && !isOpen) setIsOpen(true);

  function handleClose() {
    setIsOpen(false);
    finishErrand();
    // Safari doesn't return to a button that was tapped.
    buttonRef.current?.focus({ preventScroll: true });
  }

  return (
    <>
      <button ref={buttonRef} type="button" aria-haspopup="dialog" onClick={() => setIsOpen(true)} className={lineButtonStyle}>
        <LuPlus aria-hidden="true" className="size-4 shrink-0" />
        Add a restaurant
      </button>
      {isOpen && !account && (
        <SignInDialog
          title="Sign in to add a restaurant"
          reason="Help others find a place you know."
          errand={{ action: "restaurant" }}
          onClose={handleClose}
        />
      )}
      {isOpen && account && (
        <Suspense fallback={null}>
          <AddRestaurantDialog
            personId={account.id}
            restaurants={restaurants}
            landmarks={landmarks}
            onAdded={onAdded}
            onClose={handleClose}
          />
        </Suspense>
      )}
    </>
  );
}
