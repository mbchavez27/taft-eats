import { LuMapPinOff } from "react-icons/lu";
import { placeMapSize } from "./map-style";

type Props = { message?: string; size?: string };

/** Takes the place of a map that can't load, so the page doesn't have a hole. */
export default function MapMissing({ message = "The map couldn't load. The directions still work.", size = placeMapSize }: Props) {
  return (
    <div className={`flex flex-col items-center justify-center gap-3 rounded-md bg-line/60 p-6 text-center ${size}`}>
      <LuMapPinOff aria-hidden="true" className="size-7 text-ink-soft" />
      <p className="max-w-64 text-pretty text-ink-soft">{message}</p>
    </div>
  );
}
