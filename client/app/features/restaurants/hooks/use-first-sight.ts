import { useEffect, useRef, useState } from "react";

/** All of it has to be on the screen. */
const fullyVisible: IntersectionObserverInit = { threshold: 1 };

/** Whether something has been on the screen, for what should only start once someone can see it. Only the first options count. */
export function useFirstSight<Element extends HTMLElement>(options = fullyVisible) {
  const [firstOptions] = useState(options);
  const ref = useRef<Element>(null);
  const [isSeen, setIsSeen] = useState(false);

  useEffect(() => {
    if (!ref.current) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry?.isIntersecting) return;
        setIsSeen(true);
        observer.disconnect();
      },
      firstOptions,
    );
    observer.observe(ref.current);
    return () => observer.disconnect();
  }, [firstOptions]);

  return { ref, isSeen };
}
