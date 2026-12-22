// The fill is painted 4px inside the control on phones, so it looks small but is still easy to tap.
const base =
  "relative isolate min-h-11 items-center gap-1.5 rounded-md px-1.5 text-[0.9375rem] whitespace-nowrap transition-colors duration-200 before:absolute before:inset-x-0 before:inset-y-1 before:-z-10 before:rounded-md before:transition-colors before:duration-200 active:opacity-70 md:min-h-9 lg:px-2 md:before:inset-y-0";

/** The small title of a group of controls: beside them, or above them on phones, where they need the full width. */
export const groupLabelStyle = "px-1.5 text-[0.9375rem] leading-5 font-semibold whitespace-nowrap text-ink lg:pl-2";

/** The shared look of filters, landmarks and the sort: a small icon and text, green when in use. */
export function controlStyle(isOn: boolean): string {
  return `${base} ${
    isOn ? "font-medium text-primary before:bg-primary-soft" : "text-ink-soft hover:text-ink hover:before:bg-line/60"
  }`;
}
