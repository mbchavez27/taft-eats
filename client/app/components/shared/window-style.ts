/** Every window fades in and moves up a little, over the dimmed page. */
export const windowStyle =
  "m-auto overflow-y-auto overscroll-contain text-base text-ink opacity-0 shadow-xl transition-[opacity,translate,scale,display,overlay] transition-discrete duration-300 ease-[cubic-bezier(0.32,0.72,0,1)] [scale:0.98] [translate:0_1rem] backdrop:bg-ink/0 backdrop:transition-[background-color,display,overlay] backdrop:transition-discrete backdrop:duration-300 motion-reduce:transition-none motion-reduce:backdrop:transition-none open:opacity-100 open:[scale:1] open:[translate:0_0] open:backdrop:bg-ink/40 starting:open:opacity-0 starting:open:[scale:0.98] starting:open:[translate:0_1rem] starting:open:backdrop:bg-ink/0";

/** A small window, also on phones. */
export const smallWindowStyle = `${windowStyle} max-h-[calc(100dvh-2rem)] w-[calc(100%-2rem)] rounded-md bg-surface p-5 md:p-6`;

/** The cross in the corner of a window. Its space lines up with the text. */
export const closeButtonStyle =
  "-mt-2 -mr-3 flex size-11 shrink-0 cursor-pointer items-center justify-center rounded-md transition-colors hover:bg-line/60 active:opacity-70";
