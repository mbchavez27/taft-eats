import { LuWifiOff } from "react-icons/lu";
import { useNotice } from "~/lib/notice";

/** Over everything, also an open sidebar. Older phones show it below that one. */
function putOnTop(box: HTMLElement | null) {
  if (box && "showPopover" in box) box.showPopover();
}

/** News at the bottom of the screen, on any page. */
export default function Notice() {
  const words = useNotice();

  return (
    <>
      {/* Always there, so screen readers notice when it gets words. */}
      <p role="status" className="sr-only">
        {words}
      </p>
      {words && (
        <div
          ref={putOnTop}
          popover="manual"
          aria-hidden="true"
          className="pointer-events-none fixed inset-x-4 top-auto bottom-4 mx-auto flex w-fit max-w-md items-start gap-2.5 rounded-md bg-ink px-4 py-3 text-base text-pretty text-surface shadow-xl"
        >
          <LuWifiOff aria-hidden="true" className="mt-0.5 size-5 shrink-0" />
          {words}
        </div>
      )}
    </>
  );
}
