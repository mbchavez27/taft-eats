// Flat, with one color and no edge or shadow. Pressing it makes it a little smaller.
const flatStyle =
  "group/button inline-flex min-h-11 max-w-full items-center justify-center gap-2 rounded-md px-4 py-2 font-semibold outline-offset-2 outline-primary transition-[background-color,scale] duration-200 motion-safe:active:scale-97";

/** The main next step: solid green with cream text. Sits on its own, full size on every screen. */
export const solidButtonStyle = `${flatStyle} bg-primary text-surface hover:bg-[#3b7f3c] active:bg-[#295c2a]`;

/** The second choice beside a solid button: the same size, in sand. */
export const tallSandButtonStyle = `${flatStyle} bg-line/60 text-ink hover:bg-line/85 active:bg-line`;

// Another color sweeps in from the left on hover, like the line of a line button.
const sweepStyle =
  "group/button relative isolate inline-flex min-h-11 max-w-full cursor-pointer items-center justify-center gap-2 overflow-hidden rounded-md px-4 py-2 font-semibold min-[22.5rem]:px-5 outline-offset-2 outline-primary inset-ring-2 inset-ring-primary transition-[color,scale] duration-300 before:absolute before:inset-0.5 before:-z-10 before:origin-left before:scale-x-0 before:rounded-sm before:transition-transform before:duration-300 before:ease-out hover:before:scale-x-100 motion-safe:active:scale-97";

/** The main button of a pair on a colored band: green, and cream on hover. */
export const sweepToLightStyle = `${sweepStyle} bg-primary text-surface before:bg-surface hover:text-primary`;

/** The second one: cream with a green edge, and green on hover. */
export const sweepToGreenStyle = `${sweepStyle} bg-surface text-primary before:bg-primary hover:text-surface`;

const iconStyle = "size-4 shrink-0 transition-transform duration-200";

/** For an arrow in a solid or sand button. It moves ahead on hover. */
export const arrowIconStyle = `${iconStyle} motion-safe:group-hover/button:translate-x-1`;

/** For any other icon in one. It tilts on hover. */
export const tiltIconStyle = `${iconStyle} motion-safe:group-hover/button:-rotate-12`;

/**
 * A small helper beside something else: dark words and a green icon on a soft green line, without a box.
 * On hover a full green line draws itself over it. The words are never green, which means a filter is on.
 */
export const lineButtonStyle =
  "group relative inline-flex min-h-11 max-w-full cursor-pointer items-center gap-1.5 py-2 text-left text-[0.9375rem] font-semibold text-ink outline-primary before:absolute before:inset-x-0 before:bottom-1.25 before:h-0.5 before:bg-primary/40 after:absolute after:inset-x-0 after:bottom-1.25 after:h-0.5 after:origin-left after:scale-x-0 after:bg-primary after:transition-transform after:duration-300 after:ease-out hover:after:scale-x-100 active:opacity-70 md:min-h-9 md:py-1.5 md:before:bottom-0.5 md:after:bottom-0.5 [&_svg]:text-primary";
