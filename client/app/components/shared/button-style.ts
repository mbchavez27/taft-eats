/** The main next step: solid green with cream text. Sits on its own, full size on every screen. */
export const solidButtonStyle =
  "inline-flex min-h-11 max-w-full items-center justify-center gap-2 rounded-md bg-primary px-4 py-2 font-medium text-surface outline-offset-2 outline-primary transition-opacity duration-200 hover:opacity-90 active:opacity-70";

/**
 * A small helper beside something else: dark words and a green icon on a soft green line, without a box.
 * On hover a full green line draws itself over it. The words are never green, which means a filter is on.
 */
export const lineButtonStyle =
  "group relative inline-flex min-h-11 max-w-full cursor-pointer items-center gap-1.5 py-2 text-left text-[0.9375rem] font-semibold text-ink outline-primary before:absolute before:inset-x-0 before:bottom-1.25 before:h-0.5 before:bg-primary/40 after:absolute after:inset-x-0 after:bottom-1.25 after:h-0.5 after:origin-left after:scale-x-0 after:bg-primary after:transition-transform after:duration-300 after:ease-out hover:after:scale-x-100 active:opacity-70 md:min-h-9 md:py-1.5 md:before:bottom-0.5 md:after:bottom-0.5 [&_svg]:text-primary";

/** The second choice beside a solid button: the same size, in sand. */
export const tallSandButtonStyle =
  "inline-flex min-h-11 max-w-full items-center justify-center gap-2 rounded-md bg-line/60 px-4 py-2 font-medium text-ink outline-offset-2 outline-primary transition-colors duration-200 hover:bg-line active:opacity-70";
