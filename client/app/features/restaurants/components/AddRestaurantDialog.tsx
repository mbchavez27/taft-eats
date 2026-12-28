import { useEffect, useEffectEvent, useId, useRef, useState, type ReactNode, type SubmitEvent } from "react";
import { flushSync } from "react-dom";
import type { IconType } from "react-icons";
import { LuClock, LuMapPin, LuPlus, LuStore, LuUtensils } from "react-icons/lu";
import { boxStyle } from "~/components/shared/box-style";
import BusyIcon from "~/components/shared/BusyIcon";
import { solidButtonStyle, tallSandButtonStyle } from "~/components/shared/button-style";
import Field from "~/components/shared/Field";
import FormProblem from "~/components/shared/FormProblem";
import { windowStyle } from "~/components/shared/window-style";
import { useFormDraft } from "~/hooks/use-form-draft";
import { useModal } from "~/hooks/use-modal";
import type { AddedRestaurant } from "~/lib/form-answer";
import { readBox } from "~/lib/read-box";
import type { Landmark } from "../domain/landmark.domain";
import { looksAutomated } from "../domain/real-answer.domain";
import { dayNames } from "../domain/hours.domain";
import type { HoursFields } from "../domain/new-hours.domain";
import { noBuilding, partsOf, readNewRestaurant, type NewRestaurantFields, type NewRestaurantMistakes } from "../domain/new-restaurant.domain";
import { listCuisines } from "../domain/restaurant-filters.domain";
import { maxBannerPhotos, maxMenuPhotos, type Location, type Restaurant } from "../domain/restaurant.domain";
import { forgetRestaurantDraft, keepRestaurantDraft, photoListsOf, readRestaurantDraft } from "../hooks/new-restaurant-draft";
import { useNewRestaurant } from "../hooks/use-new-restaurant";
import { usePickedPhotos } from "../hooks/use-picked-photos";
import AddRestaurantHeader from "./AddRestaurantHeader";
import ChoiceBox from "./ChoiceBox";
import DishRows, { readDishRows } from "./DishRows";
import { partTitleStyle } from "./part-title-style";
import HoursPicker from "./HoursPicker";
import PhotoPicker from "./PhotoPicker";
import PinPicker from "./PinPicker";
import SelectBox from "./SelectBox";

export type AddRestaurantDialogProps = {
  /** Who is adding it. Only they get back what they filled in. */
  personId: string;
  restaurants: readonly Restaurant[];
  landmarks: readonly Landmark[];
  /** Once everyone can see it. */
  onAdded: (restaurant: AddedRestaurant) => void;
  onClose: () => void;
};

/** De La Salle University, for when there is no campus. */
const defaultStart: Location = { latitude: 14.5648, longitude: 120.9932 };

/** Most places open every day, so people only turn off the days it is closed. */
const everyDay: HoursFields = { isSame: true, opens: "", closes: "", days: dayNames.map(() => ({ isOpen: true, opens: "", closes: "" })) };

const lineStyle = `h-11 ${boxStyle}`;
const pairStyle = "grid grid-cols-1 gap-x-6 gap-y-6 sm:grid-cols-2 lg:gap-x-8";

/**
 * The form to add one place, with its photos, first dishes and exact spot. The browser's own dialog
 * keeps the keyboard inside and closes on Escape. What they filled in is there again when they come back.
 */
export default function AddRestaurantDialog({ personId, restaurants, landmarks, onAdded, onClose }: AddRestaurantDialogProps) {
  const titleId = useId();
  const { dialogRef, close } = useModal();
  const [words] = useState(() => readRestaurantDraft(personId));
  const lists = photoListsOf(personId);
  const photos = usePickedPhotos(lists.photos);
  const menuPhotos = usePickedPhotos(lists.menuPhotos);
  const { send, answer, isBusy, added } = useNewRestaurant();
  const [mistakes, setMistakes] = useState<NewRestaurantMistakes>({});
  const [lastAnswer, setLastAnswer] = useState(answer);
  // Our server has the last word, such as when someone else just added the same place.
  if (answer !== lastAnswer) {
    setLastAnswer(answer);
    setMistakes(partsOf(answer?.mistakes ?? {}));
  }
  const [buildingId, setBuildingId] = useState(words?.buildingId ?? "");
  const [pin, setPin] = useState(words?.pin);
  const [hours, setHours] = useState<HoursFields>(words?.hours ?? everyDay);
  const formRef = useRef<HTMLFormElement>(null);
  const stopDraft = useFormDraft(formRef, (typed) => keepRestaurantDraft(personId, readWords(typed)));
  const openedAt = useRef(0);
  const trapRef = useRef<HTMLInputElement>(null);
  const [isSuspicious, setIsSuspicious] = useState(false);
  const hasMistakes = Object.values(mistakes).some((mistake) => mistake);
  const problem = isSuspicious ? "That was very fast. Check your answers, then press the button again." : hasMistakes ? undefined : answer?.problem;
  const buildings = landmarks.filter(({ kind }) => kind === "building");
  const start = landmarks.find(({ isCampus }) => isCampus);

  useEffect(() => {
    // Someone who filled it in before can be fast.
    if (!words) openedAt.current = Date.now();
  }, [words]);

  useEffect(() => {
    if (answer?.mistakes && formRef.current) focusFirstWrong(formRef.current);
  }, [answer]);

  const finish = useEffectEvent((restaurant: AddedRestaurant) => {
    stopDraft();
    forgetRestaurantDraft(personId);
    onAdded(restaurant);
    close();
  });

  useEffect(() => {
    if (added) finish(added);
  }, [added]);

  function readWords(typed: FormData): Omit<NewRestaurantFields, "photos" | "menuPhotos"> {
    return {
      name: readBox(typed, "name"),
      cuisine: readBox(typed, "cuisine"),
      dishes: readDishRows(typed),
      cheapest: readBox(typed, "cheapest"),
      priciest: readBox(typed, "priciest"),
      hours,
      buildingId,
      whereToLook: readBox(typed, "whereToLook"),
      pin,
    };
  }

  function handleBuilding(id: string) {
    setBuildingId(id);
    // The pin jumps there, also when it was somewhere else. People can still move it to the exact door.
    const building = buildings.find((landmark) => landmark.id === id);
    if (building) setPin(building.location);
    // What was wrong is fixed now, so don't leave the words there.
    setMistakes((current) => ({ ...current, buildingId: undefined, ...(building && { pin: undefined }) }));
  }

  function handlePin(location: Location) {
    setPin(location);
    setMistakes((current) => ({ ...current, pin: undefined }));
  }

  function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const fields = { ...readWords(new FormData(form)), photos: photos.photos, menuPhotos: menuPhotos.photos };
    const result = readNewRestaurant(fields, { restaurants, landmarks });

    if (result.ok) {
      const trap = trapRef.current;
      if (looksAutomated({ trap: trap?.value ?? "", msOpen: Date.now() - openedAt.current })) {
        // A person whose browser filled the box in gets through on the second try.
        if (trap) trap.value = "";
        setMistakes({});
        setIsSuspicious(true);
        return;
      }
      setMistakes({});
      setIsSuspicious(false);
      send(result.restaurant);
      return;
    }
    setIsSuspicious(false);
    flushSync(() => setMistakes(result.mistakes));
    focusFirstWrong(form);
  }

  return (
    <dialog ref={dialogRef} aria-labelledby={titleId} onClose={onClose} className={`max-h-[calc(100dvh-2rem)] w-[calc(100%-2rem)] max-w-4xl rounded-md bg-surface ${windowStyle}`}>
      <AddRestaurantHeader titleId={titleId} onClose={close} />
      <form ref={formRef} noValidate onSubmit={handleSubmit} className="px-5 pb-6 md:px-8 md:pb-8 lg:px-10 lg:pb-10">
        <Part title="About" Icon={LuStore} description="What it's called, what it serves and how it looks.">
          <div className={pairStyle}>
            <Field label="Name" mistake={mistakes.name}>
              {(box) => <input {...box} name="name" defaultValue={words?.name} maxLength={80} autoComplete="off" className={lineStyle} />}
            </Field>
            <Field label="Kind of food" mistake={mistakes.cuisine}>
              {(box) => (
                <ChoiceBox
                  {...box}
                  name="cuisine"
                  first={words?.cuisine}
                  prompt="Choose a kind"
                  options={listCuisines(restaurants)}
                  otherLabel="Another kind"
                  example="Vietnamese"
                  maxLength={30}
                />
              )}
            </Field>
          </div>
          <PhotoPicker
            label="Photos of the food or the place"
            hint={`Up to ${maxBannerPhotos}. The first one is the cover.`}
            of="photo"
            max={maxBannerPhotos}
            picked={photos}
            mistake={mistakes.photos}
          />
        </Part>
        <Part title="Menu" Icon={LuUtensils} description="What people can order, and what a meal costs.">
          <PhotoPicker
            label="Pictures of the menu"
            hint={`The printed menu or the board, up to ${maxMenuPhotos}.`}
            of="menu picture"
            max={maxMenuPhotos}
            picked={menuPhotos}
            mistake={mistakes.menuPhotos}
          />
          <DishRows first={words?.dishes} mistakes={mistakes.dishes} />
          <div className="grid grid-cols-1 gap-x-4 gap-y-6 min-[20rem]:grid-cols-2 sm:gap-x-6 lg:gap-x-8">
            <Field label="Cheapest meal" hint="In pesos" mistake={mistakes.cheapest}>
              {(box) => <input {...box} name="cheapest" defaultValue={words?.cheapest} inputMode="numeric" maxLength={10} autoComplete="off" className={lineStyle} />}
            </Field>
            <Field label="Priciest meal" hint="In pesos" mistake={mistakes.priciest}>
              {(box) => <input {...box} name="priciest" defaultValue={words?.priciest} inputMode="numeric" maxLength={10} autoComplete="off" className={lineStyle} />}
            </Field>
          </div>
        </Part>
        <Part title="Hours" Icon={LuClock} description="When it's open, so nobody walks there for nothing.">
          <HoursPicker hours={hours} mistakes={mistakes.hours} onChange={setHours} />
        </Part>
        <Part title="Location" Icon={LuMapPin} description="Where the door is, so nobody gets lost.">
          <div className={pairStyle}>
            <Field label="Building" mistake={mistakes.buildingId}>
              {(box) => (
                <SelectBox
                  {...box}
                  name="buildingId"
                  value={buildingId}
                  prompt="Choose a building"
                  options={[...buildings.map(({ id, fullName }) => ({ value: id, label: fullName })), { value: noBuilding, label: "Not in one of these" }]}
                  onChoose={handleBuilding}
                />
              )}
            </Field>
            <Field label="Where to look (optional)" hint="Such as 2nd floor, beside the escalator" mistake={mistakes.whereToLook}>
              {(box) => <input {...box} name="whereToLook" defaultValue={words?.whereToLook} maxLength={100} autoComplete="off" className={lineStyle} />}
            </Field>
          </div>
          <PinPicker pin={pin} start={start?.location ?? defaultStart} landmarks={landmarks} mistake={mistakes.pin} onPin={handlePin} />
        </Part>
        {/* Out of sight and out of reach of the keyboard, so only a script fills it in. */}
        <div aria-hidden="true" className="absolute size-px overflow-hidden opacity-0">
          <label>
            Leave this empty
            <input ref={trapRef} name="leaveEmpty" tabIndex={-1} autoComplete="off" />
          </label>
        </div>
        <div className="space-y-4 border-t border-line pt-6">
          <FormProblem isBusy={isBusy}>{problem}</FormProblem>
          <div className="flex flex-wrap gap-3">
            <button type="submit" className={`cursor-pointer ${solidButtonStyle}`}>
              <BusyIcon isBusy={isBusy}>
                <LuPlus aria-hidden="true" className="size-4 shrink-0" />
              </BusyIcon>
              Add restaurant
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

/** From the top. The pin has no box, so its whole part gets the keyboard. */
function focusFirstWrong(form: HTMLFormElement) {
  form.querySelector<HTMLElement>('[aria-invalid="true"], [data-wrong="true"]')?.focus();
}

type PartProps = { title: string; description: string; Icon: IconType; children: ReactNode };

function Part({ title, description, Icon, children }: PartProps) {
  return (
    <section aria-label={title} className="space-y-6 border-line py-8 not-first:border-t lg:space-y-8 lg:py-10">
      <div className="flex items-center gap-4">
        <span aria-hidden="true" className="flex size-12 shrink-0 items-center justify-center rounded-md bg-primary-soft text-primary max-[12rem]:hidden">
          <Icon className="size-6" />
        </span>
        <div className="min-w-0">
          <h3 className={partTitleStyle}>{title}</h3>
          <p className="text-[0.9375rem] text-pretty text-ink-soft">{description}</p>
        </div>
      </div>
      {children}
    </section>
  );
}
