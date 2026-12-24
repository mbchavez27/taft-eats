/** The main next step: solid green with cream text. Sits on its own, full size on every screen. */
export const solidButtonStyle =
  "inline-flex min-h-11 max-w-full items-center justify-center gap-2 rounded-md bg-primary px-4 py-2 font-medium text-surface outline-offset-2 outline-primary transition-opacity duration-200 hover:opacity-90 active:opacity-70";

/**
 * A small helper beside something else: a light sand fill. Never green, which means a filter is on.
 * The fill is painted 4px inside on phones, so it lines up with the filters but is still easy to tap.
 */
export const sandButtonStyle =
  "relative isolate inline-flex min-h-11 cursor-pointer items-center gap-1.5 rounded-md px-3 text-[0.9375rem] font-medium whitespace-nowrap text-ink outline-primary before:absolute before:inset-x-0 before:inset-y-1 before:-z-10 before:rounded-md before:bg-line/60 before:transition-colors before:duration-200 hover:before:bg-line active:opacity-70 md:min-h-9 md:before:inset-y-0";

/** The second choice beside a solid button: the same size, in sand. */
export const tallSandButtonStyle =
  "inline-flex min-h-11 max-w-full items-center justify-center gap-2 rounded-md bg-line/60 px-4 py-2 font-medium text-ink outline-offset-2 outline-primary transition-colors duration-200 hover:bg-line active:opacity-70";
