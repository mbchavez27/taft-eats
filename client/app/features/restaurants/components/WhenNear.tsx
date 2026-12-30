import type { ReactNode } from "react";
import { useFirstSight } from "../hooks/use-first-sight";

type Props = {
  /** Holds the space until then, so nothing jumps. */
  placeholder: ReactNode;
  children: ReactNode;
};

/** Shows something heavy only once someone scrolls near it, early enough that they rarely see it load. */
export default function WhenNear({ placeholder, children }: Props) {
  const { ref, isSeen } = useFirstSight<HTMLDivElement>({ rootMargin: "400px 0px" });
  return (
    <div ref={ref} className="h-full">
      {isSeen ? children : placeholder}
    </div>
  );
}
