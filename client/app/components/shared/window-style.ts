/**
 * How every window comes and goes. It rises into place while the page dims behind it, and leaves
 * faster than it came, because by then people want the page back.
 */
export const windowMotionStyle =
  "opacity-0 transition-[opacity,translate,scale] duration-350 ease-[cubic-bezier(0.32,0.72,0,1)] [scale:0.96] [translate:0_1.5rem] backdrop:bg-ink/0 backdrop:transition-[background-color] backdrop:duration-350 motion-reduce:transition-none motion-reduce:backdrop:transition-none open:opacity-100 open:[scale:1] open:[translate:0_0] open:backdrop:bg-ink/40 starting:open:opacity-0 starting:open:[scale:0.96] starting:open:[translate:0_1.5rem] starting:open:backdrop:bg-ink/0 open:data-closing:opacity-0 open:data-closing:duration-200 open:data-closing:[scale:0.98] open:data-closing:[translate:0_0.75rem] open:data-closing:backdrop:bg-ink/0 open:data-closing:backdrop:duration-200";

export const windowStyle = `m-auto overflow-y-auto overscroll-contain text-base text-ink shadow-xl ${windowMotionStyle}`;

/** A small window, also on phones. */
export const smallWindowStyle = `${windowStyle} max-h-[calc(100dvh-2rem)] w-[calc(100%-2rem)] rounded-md bg-surface p-5 md:p-6`;

/** The cross in the corner of a window. Its space lines up with the text. */
export const closeButtonStyle =
  "-mt-2 -mr-3 flex size-11 shrink-0 cursor-pointer items-center justify-center rounded-md transition-colors hover:bg-line/60 active:opacity-70";
