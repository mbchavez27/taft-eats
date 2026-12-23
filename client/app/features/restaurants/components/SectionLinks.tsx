type Props = { sections: readonly string[]; onJump: (section: string) => void };

/** Jumps to a part of the page. Buttons, so the web address and back button stay as they are. */
export default function SectionLinks({ sections, onJump }: Props) {
  return (
    // Sticks right under the navbar, on the same screens where the navbar itself stays put.
    <nav aria-label="On this page" className="top-14 z-10 border-b border-line bg-page min-[20rem]:sticky">
      <div className="page-container">
        <div className="-ml-2 flex flex-wrap gap-x-2 py-2 md:gap-x-6">
          {sections.map((section) => (
            <button
              key={section}
              type="button"
              onClick={() => onJump(section)}
              className="h-11 cursor-pointer rounded-md px-2 font-medium text-ink-soft transition-colors hover:bg-line/60 hover:text-ink active:opacity-70 md:text-lg"
            >
              {section}
            </button>
          ))}
        </div>
      </div>
    </nav>
  );
}
