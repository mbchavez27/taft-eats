type Props<Section extends string> = {
  sections: readonly Section[];
  /** The one being read. */
  current?: Section;
  onJump: (section: Section) => void;
};

/** Shows which part of the page is being read, and jumps to the others. Buttons, so the web address and back button stay as they are. */
export default function SectionLinks<Section extends string>({ sections, current, onJump }: Props<Section>) {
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
              aria-current={section === current ? "location" : undefined}
              className={`h-11 cursor-pointer rounded-md px-2 font-medium transition-colors duration-200 motion-reduce:transition-none active:opacity-70 md:text-lg ${
                section === current ? "bg-primary-soft text-primary" : "text-ink-soft hover:bg-line/60 hover:text-ink"
              }`}
            >
              {section}
            </button>
          ))}
        </div>
      </div>
    </nav>
  );
}
