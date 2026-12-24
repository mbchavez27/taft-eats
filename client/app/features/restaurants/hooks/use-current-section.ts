import { useEffect, useRef, useState, type RefObject } from "react";
import { currentSection } from "../domain/restaurant-page.domain";

/** A title counts a little before it reaches the spot where a jump would put it. */
const headStartPx = 48;

/** A jump is over when the page has been still for this long. Not every browser says when it ends. */
const stillMs = 200;

/** The section someone is reading, found by its `data-section` title. `choose` sets it before a jump. */
export function useCurrentSection<Section extends string>(
  pageRef: RefObject<HTMLElement | null>,
  sections: readonly Section[],
): Readonly<{ current: Section | undefined; choose: (section: Section) => void }> {
  const [current, setCurrent] = useState<Section | undefined>(sections[0]);
  const jumpTimer = useRef<number>(undefined);

  function endJump() {
    window.clearTimeout(jumpTimer.current);
    jumpTimer.current = undefined;
  }

  // While jumping, the sections passed on the way don't count.
  function keepJumping() {
    window.clearTimeout(jumpTimer.current);
    jumpTimer.current = window.setTimeout(endJump, stillMs);
  }

  useEffect(() => {
    let frame = 0;

    function update() {
      frame = 0;
      const page = pageRef.current;
      if (!page || jumpTimer.current !== undefined) return;
      const titles = sections.flatMap((section) => {
        const title = page.querySelector(`[data-section="${section}"]`);
        return title ? [{ section, title, top: title.getBoundingClientRect().top }] : [];
      });
      if (!titles[0]) return;
      const line = parseFloat(getComputedStyle(titles[0].title).scrollMarginTop) + headStartPx;
      const { scrollHeight, clientHeight } = document.documentElement;
      const isAtBottom = window.scrollY > 0 && window.scrollY + clientHeight >= scrollHeight - 2;
      setCurrent(currentSection(titles, line, isAtBottom));
    }

    function handleMove() {
      if (jumpTimer.current !== undefined) return keepJumping();
      frame ||= requestAnimationFrame(update);
    }

    // Someone who scrolls during a jump takes over.
    const takeOver = ["wheel", "touchmove", "keydown"] as const;
    const passive = { passive: true };

    update();
    window.addEventListener("scroll", handleMove, passive);
    window.addEventListener("resize", handleMove);
    for (const event of takeOver) window.addEventListener(event, endJump, passive);
    return () => {
      endJump();
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", handleMove);
      window.removeEventListener("resize", handleMove);
      for (const event of takeOver) window.removeEventListener(event, endJump);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps -- `keepJumping` only uses the timer, which never changes.
  }, [pageRef, sections]);

  function choose(section: Section) {
    setCurrent(section);
    keepJumping();
  }

  return { current, choose };
}
