import { useEffect, type MouseEvent, type ReactNode } from "react";
import { LuMenu, LuX } from "react-icons/lu";
import { useDialog } from "~/hooks/use-modal";
import NavTooltip from "./NavTooltip";

type Props = {
  children: ReactNode;
  /** At the bottom. */
  account: ReactNode;
};

/** Matches `lg`, where the full navbar takes over. */
const fullNavbar = "(min-width: 64rem)";

/**
 * A burger icon that opens a sidebar from the right, for phones and tablets.
 * The browser's own dialog keeps the keyboard inside, closes on Escape and returns focus.
 */
export default function SideMenu({ children, account }: Props) {
  const { dialogRef, open, close } = useDialog();

  // Turning a tablet sideways can bring the full navbar back. An open sidebar would block it.
  useEffect(() => {
    const query = window.matchMedia(fullNavbar);
    query.addEventListener("change", close);
    return () => query.removeEventListener("change", close);
  }, [close]);

  function handleClick(event: MouseEvent<HTMLDialogElement>) {
    const isBackdrop = event.target === event.currentTarget;
    const isLink = event.target instanceof Element && event.target.closest("a") !== null;
    // The next page has its own animation, which the sidebar must not wait for.
    if (isLink) event.currentTarget.close();
    else if (isBackdrop) close();
  }

  return (
    <>
      <button
        type="button"
        aria-label="Menu"
        aria-haspopup="dialog"
        onClick={open}
        className="group relative flex size-11 cursor-pointer items-center justify-center rounded-md active:opacity-70"
      >
        <LuMenu aria-hidden="true" className="size-6" />
        <NavTooltip label="Menu" />
      </button>
      {/* The click only closes it from outside. Keyboards have Escape and the close button. */}
      {/* eslint-disable-next-line jsx-a11y/click-events-have-key-events, jsx-a11y/no-noninteractive-element-interactions */}
      <dialog
        ref={dialogRef}
        aria-label="Menu"
        onClick={handleClick}
        className="[view-transition-name:side-menu] mr-0 ml-auto h-dvh max-h-none w-72 max-w-[85vw] translate-x-full bg-surface text-ink shadow-xl transition-[translate,display,overlay] transition-discrete duration-400 ease-[cubic-bezier(0.32,0.72,0,1)] backdrop:bg-ink/0 backdrop:transition-[background-color,display,overlay] backdrop:transition-discrete backdrop:duration-400 open:translate-x-0 open:backdrop:bg-ink/40 starting:open:translate-x-full starting:open:backdrop:bg-ink/0 open:data-closing:translate-x-full open:data-closing:backdrop:bg-ink/0"
      >
        <div className="flex min-h-full flex-col px-4 pb-6">
          <div className="-mr-1.5 flex h-14 items-center justify-end">
            <button
              type="button"
              aria-label="Close menu"
              onClick={close}
              className="flex size-11 cursor-pointer items-center justify-center rounded-md outline-primary active:opacity-70"
            >
              <LuX aria-hidden="true" className="size-6" />
            </button>
          </div>
          <nav aria-label="Main" className="mt-2 grid gap-1">
            {children}
          </nav>
          <div className="mt-auto pt-8 text-center">
            {account}
          </div>
        </div>
      </dialog>
    </>
  );
}
