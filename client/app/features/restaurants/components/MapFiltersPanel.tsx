import { useId } from "react";
import { LuSlidersHorizontal, LuX } from "react-icons/lu";
import { solidButtonStyle } from "~/components/shared/button-style";
import { useCloseOnLaptop } from "~/hooks/use-close-on-laptop";
import { useDialog } from "~/hooks/use-modal";
import { countActiveFilters } from "../domain/restaurant-filters.domain";
import { describeMatches } from "../domain/restaurant.domain";
import { controlStyle } from "./control-style";
import MapFilters, { type MapFiltersProps } from "./MapFilters";

/** A button that opens the filters from the left, for phones and tablets, where they don't fit beside the map. */
export default function MapFiltersPanel(props: MapFiltersProps) {
  const { filters, matchCount } = props;
  const titleId = useId();
  const { dialogRef, open, close } = useDialog();
  useCloseOnLaptop(close);
  const activeCount = countActiveFilters(filters);

  return (
    <>
      <button
        type="button"
        aria-haspopup="dialog"
        onClick={open}
        className={`-ml-1.5 inline-flex cursor-pointer outline-primary ${controlStyle(activeCount > 0)}`}
      >
        <LuSlidersHorizontal aria-hidden="true" className="size-4 shrink-0" />
        {activeCount > 0 ? `Filters · ${activeCount}` : "Filters"}
      </button>
      {/* The click only closes it from outside. Keyboards have Escape and the close button. */}
      {/* eslint-disable-next-line jsx-a11y/click-events-have-key-events, jsx-a11y/no-noninteractive-element-interactions */}
      <dialog
        ref={dialogRef}
        aria-labelledby={titleId}
        onClick={(event) => {
          if (event.target === event.currentTarget) close();
        }}
        className="mr-auto ml-0 h-dvh max-h-none w-80 max-w-[85vw] -translate-x-full bg-surface text-ink shadow-xl transition-[translate,display,overlay] transition-discrete duration-400 ease-[cubic-bezier(0.32,0.72,0,1)] backdrop:bg-ink/0 backdrop:transition-[background-color,display,overlay] backdrop:transition-discrete backdrop:duration-400 open:translate-x-0 open:backdrop:bg-ink/40 starting:open:-translate-x-full starting:open:backdrop:bg-ink/0 open:data-closing:-translate-x-full open:data-closing:backdrop:bg-ink/0"
      >
        <div className="flex min-h-full flex-col px-4">
          <div className="-mr-1.5 flex h-14 items-center justify-between">
            <h2 id={titleId} className="text-xl font-bold tracking-tight">
              Filters
            </h2>
            <button
              type="button"
              aria-label="Close filters"
              onClick={close}
              className="flex size-11 cursor-pointer items-center justify-center rounded-md outline-primary active:opacity-70"
            >
              <LuX aria-hidden="true" className="size-6" />
            </button>
          </div>
          <MapFilters {...props} />
          {/* Stays in reach while the choices scroll behind it. */}
          <div className="sticky bottom-0 mt-auto bg-surface pt-4 pb-6">
            <button type="button" onClick={close} className={`w-full cursor-pointer ${solidButtonStyle}`}>
              {matchCount > 0 ? `Show ${describeMatches(matchCount)}` : "Back to the map"}
            </button>
          </div>
        </div>
      </dialog>
    </>
  );
}
