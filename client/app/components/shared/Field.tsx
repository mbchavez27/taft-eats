import { useId, type ReactNode } from "react";
import { LuCircleAlert } from "react-icons/lu";

type Box = { id: string; "aria-invalid": boolean; "aria-describedby": string | undefined };

type Props = { label: string; hint?: string; mistake?: string; children: (box: Box) => ReactNode };

/** A label above a box, with a hint or what to fix below. */
export default function Field({ label, hint, mistake, children }: Props) {
  const id = useId();
  const note = mistake ?? hint;

  return (
    <div>
      <label htmlFor={id} className="mb-1.5 block font-medium">
        {label}
      </label>
      {children({ id, "aria-invalid": mistake !== undefined, "aria-describedby": note && `${id}-note` })}
      {note && (
        <p id={`${id}-note`} className={`mt-1.5 flex gap-1.5 text-sm ${mistake ? "font-medium" : "text-ink-soft"}`}>
          {mistake && <LuCircleAlert aria-hidden="true" className="mt-0.5 size-4 shrink-0" />}
          {note}
        </p>
      )}
    </div>
  );
}
