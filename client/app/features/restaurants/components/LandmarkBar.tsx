import { useId, useState } from "react";
import { pageIndexOf, pagesOf, type Landmark } from "../domain/landmark.domain";
import { usePageTurn } from "../hooks/use-page-turn";
import LandmarkButtons from "./LandmarkButtons";
import PageArrows from "./PageArrows";
import { groupLabelStyle } from "./control-style";

type Props = {
  landmarks: readonly Landmark[];
  chosen?: Landmark;
  /** Gets an empty id when someone lets go of the chosen one. */
  onChoose: (id: string) => void;
};

/** Landmarks to pick from, 5 at a time. Phones swipe through all of them instead. */
export default function LandmarkBar({ landmarks, chosen, onChoose }: Props) {
  const chosenPage = chosen ? pageIndexOf(landmarks.indexOf(chosen)) : undefined;
  const pageCount = pagesOf(landmarks.length);
  const labelId = useId();
  const [page, setPage] = useState(chosenPage ?? 0);

  // Follow the choice when it changes, such as with the back button.
  const [lastChosenId, setLastChosenId] = useState(chosen?.id);
  if (lastChosenId !== chosen?.id) {
    setLastChosenId(chosen?.id);
    if (chosenPage !== undefined) setPage(chosenPage);
  }

  const turn = usePageTurn(page);

  return (
    // On phones the line reaches the screen edge.
    <div className="-mr-5 min-w-0 grow basis-full max-md:mt-2 sm:-mr-10 md:mr-0 md:flex md:items-center md:gap-x-2 xl:basis-auto">
      <p id={labelId} className={groupLabelStyle}>
        Landmarks
      </p>
      <div className="flex min-w-0 grow items-center justify-between">
        <LandmarkButtons
          landmarks={landmarks}
          chosen={chosen}
          page={page}
          turn={turn}
          labelId={labelId}
          onChoose={onChoose}
        />
        {pageCount > 1 && (
          <div className="hidden md:block">
            <PageArrows of="landmarks" page={page + 1} pageCount={pageCount} onChange={(next) => setPage(next - 1)} />
          </div>
        )}
      </div>
    </div>
  );
}
