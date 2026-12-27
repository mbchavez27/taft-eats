import { LuLocateFixed } from "react-icons/lu";
import { lineButtonStyle } from "~/components/shared/button-style";

/** Why the row isn't about the visitor. Someone far away gets a reason, because asking again won't help. */
export type LocationHelp = "ask" | "asking" | "failed" | "far";

type Props = {
  help: LocationHelp;
  /** Has room for the long words, also on phones. */
  isRoomy?: boolean;
  onAsk: () => void;
};

const messages: Partial<Record<LocationHelp, string>> = {
  failed: "We couldn't get your location.",
  far: "You're far from Taft right now.",
};

/** Shows that we are finding the visitor, or offers to try when they said no or it failed. */
export default function LocationButton({ help, isRoomy = false, onAsk }: Props) {
  return (
    <div className="flex flex-wrap items-center gap-x-3">
      <p role="status" className="text-[0.9375rem] text-ink-soft empty:sr-only">
        {messages[help]}
      </p>
      {help !== "far" && (
        <button type="button" aria-disabled={help === "asking"} onClick={onAsk} className={lineButtonStyle}>
          <LuLocateFixed aria-hidden="true" className="size-4 shrink-0" />
          {/* Phones only have room for the short words beside the title. */}
          {help === "asking" && (
            <span>
              Finding<span className="max-sm:hidden"> you</span>…
            </span>
          )}
          {help === "failed" && "Try again"}
          {help === "ask" && isRoomy && "Use my location"}
          {help === "ask" && !isRoomy && (
            <>
              <span className="sm:hidden">Near me</span>
              <span className="max-sm:hidden">Use my location</span>
            </>
          )}
        </button>
      )}
    </div>
  );
}
