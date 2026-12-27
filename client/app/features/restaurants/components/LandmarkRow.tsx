import { LuChevronDown } from "react-icons/lu";
import { titleOfLandmark, type Landmark } from "../domain/landmark.domain";

type Props = { landmarks: readonly Landmark[]; chosen?: Landmark; onChoose: (id: string) => void };

/** One line with the browser's own dropdown on top, invisible, like the filters of the list (`SelectMenu`). */
export default function LandmarkRow({ landmarks, chosen, onChoose }: Props) {
  return (
    <div className="relative flex items-center justify-between gap-3 rounded-md text-[0.9375rem] outline-offset-4 outline-primary has-focus-visible:outline-2">
      <span aria-hidden="true" className="font-semibold text-ink">
        Landmark
      </span>
      <span
        aria-hidden="true"
        className={`flex min-w-0 items-center gap-1.5 font-medium ${chosen ? "text-primary" : "text-ink-soft"}`}
      >
        <span className="truncate">{chosen ? titleOfLandmark(chosen) : "Any"}</span>
        <LuChevronDown className="size-5 shrink-0 text-primary" />
      </span>
      <select
        aria-label="Landmark"
        value={chosen?.id ?? ""}
        onChange={(event) => onChoose(event.target.value)}
        // Taller than the words, so it is easy to tap.
        className="absolute inset-x-0 -inset-y-3 h-[calc(100%+1.5rem)] w-full cursor-pointer appearance-none text-base text-ink opacity-0"
      >
        <option value="">Any</option>
        {landmarks.map((landmark) => (
          <option key={landmark.id} value={landmark.id}>
            {titleOfLandmark(landmark)}
          </option>
        ))}
      </select>
    </div>
  );
}
