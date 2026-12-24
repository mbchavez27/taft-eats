import { LuLocateFixed } from "react-icons/lu";
import { sandButtonStyle } from "~/components/shared/button-style";

/** Why the row isn't about the visitor. Someone far away gets a reason, because asking again won't help. */
export type LocationHelp = "ask" | "asking" | "failed" | "far";

type Props = { help: LocationHelp; onAsk: () => void };

const messages: Partial<Record<LocationHelp, string>> = {
  failed: "We couldn't get your location.",
  far: "You're far from Taft right now.",
};

/** Offers to sort by where the visitor is. The browser asks for permission only after the click. */
export default function LocationButton({ help, onAsk }: Props) {
  return (
    <div className="flex flex-wrap items-center gap-x-3">
      <p role="status" className="text-[0.9375rem] text-ink-soft empty:sr-only">
        {messages[help]}
      </p>
      {help !== "far" && (
        <button type="button" aria-disabled={help === "asking"} onClick={onAsk} className={sandButtonStyle}>
          <LuLocateFixed aria-hidden="true" className="size-4 shrink-0" />
          {help === "asking" && "Finding you…"}
          {help === "failed" && "Try again"}
          {help === "ask" && (
            <>
              {/* Phones only have room for the short one beside the title. */}
              <span className="sm:hidden">Near me</span>
              <span className="max-sm:hidden">Use my location</span>
            </>
          )}
        </button>
      )}
    </div>
  );
}
