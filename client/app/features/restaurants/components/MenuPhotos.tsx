import { useId, useState } from "react";
import { LuMaximize2 } from "react-icons/lu";
import type { Photo } from "../domain/restaurant.domain";
import { useRowScroll } from "../hooks/use-row-scroll";
import MenuViewer from "./MenuViewer";
import { partTitleStyle } from "./part-title-style";
import PlacePhoto from "./PlacePhoto";
import SidewaysRow from "./SidewaysRow";

type Props = { photos: readonly Photo[] };

/** Pictures of the printed menu. A click or tap opens one full screen. */
export default function MenuPhotos({ photos }: Props) {
  const titleId = useId();
  const scroll = useRowScroll("menu");
  /** Counts from 1. Absent while the viewer is closed. */
  const [openPage, setOpenPage] = useState<number>();

  function handleClose(lastPage: number) {
    setOpenPage(undefined);
    // Return to the page they were reading, which may not be the one they opened.
    const button = scroll.rowRef.current?.querySelectorAll("button")[lastPage - 1];
    button?.focus({ preventScroll: true });
    button?.scrollIntoView({ behavior: "instant", block: "nearest", inline: "nearest" });
  }

  return (
    <div>
      <h3 id={titleId} className={`mb-4 md:mb-5 ${partTitleStyle}`}>
        Pictures
      </h3>
      <SidewaysRow of="menu pictures" labelledBy={titleId} scroll={scroll}>
        {photos.map((photo, index) => (
          <li
            key={index}
            className="w-[42%] shrink-0 snap-start sm:w-[30%] md:w-[23%] lg:w-[calc((100%-2.25rem)/4)] xl:w-[calc((100%-3rem)/5)]"
          >
            <button
              type="button"
              aria-label={`Open menu page ${index + 1} of ${photos.length}`}
              aria-haspopup="dialog"
              onClick={() => setOpenPage(index + 1)}
              className="group relative block aspect-3/4 w-full cursor-zoom-in overflow-clip rounded-md bg-line -outline-offset-4 active:opacity-85"
            >
              <PlacePhoto photo={photo} sizes="(min-width: 80rem) 18vw, (min-width: 48rem) 22vw, 42vw" />
              {/* A thin edge, because many menus are as light as the page. */}
              <span aria-hidden="true" className="absolute inset-0 rounded-md inset-ring inset-ring-ink/15 transition-colors duration-200 group-hover:bg-ink/10" />
              <span aria-hidden="true" className="absolute right-2 bottom-2 flex size-8 items-center justify-center rounded-md bg-black/60 text-surface">
                <LuMaximize2 className="size-4" />
              </span>
            </button>
          </li>
        ))}
      </SidewaysRow>
      {openPage !== undefined && <MenuViewer photos={photos} firstPage={openPage} onClose={handleClose} />}
    </div>
  );
}
