import { useNavigation } from "react-router";
import { useIsSlow } from "~/hooks/use-is-slow";

/** A thin line across the top while the next page takes longer than a moment. */
export default function LoadingLine() {
  const isSlow = useIsSlow(useNavigation().state !== "idle");

  return (
    <div role="status" className="pointer-events-none fixed inset-x-0 top-0 z-60 h-1 overflow-hidden">
      {isSlow && (
        <>
          <div aria-hidden="true" className="h-full bg-gold-bright motion-safe:animate-[loading-line_1.2s_ease-in-out_infinite]" />
          <span className="sr-only">Loading the page</span>
        </>
      )}
    </div>
  );
}
