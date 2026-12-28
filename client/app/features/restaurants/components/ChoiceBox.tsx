import { useRef, useState } from "react";
import { flushSync } from "react-dom";
import { LuList } from "react-icons/lu";
import { boxStyle } from "~/components/shared/box-style";
import SelectBox from "./SelectBox";

type Props = {
  id: string;
  "aria-invalid": boolean;
  "aria-describedby": string | undefined;
  /** What the answer is called in the form, chosen or typed. */
  name: string;
  /** What they answered before, if anything. */
  first?: string;
  prompt: string;
  options: readonly string[];
  /** The last option, for an answer that isn't on the list. */
  otherLabel: string;
  /** An example of what to type. */
  example: string;
  maxLength: number;
};

/** Longer than any answer can be, so it never stands for a real one. */
const other = "other".padEnd(100);

/** A dropdown that turns into a box to type in, for an answer that isn't on its list. */
export default function ChoiceBox({ name, first = "", prompt, options, otherLabel, example, maxLength, ...box }: Props) {
  const slotRef = useRef<HTMLDivElement>(null);
  const [choice, setChoice] = useState(() => (first === "" || options.includes(first) ? first : other));
  const isTyping = choice === other;

  function change(next: string) {
    flushSync(() => setChoice(next));
    // One box takes the place of the other, so the keyboard goes along.
    slotRef.current?.querySelector<HTMLElement>(`#${CSS.escape(box.id)}`)?.focus();
  }

  return (
    <div ref={slotRef} className="relative">
      {isTyping ? (
        <>
          <input {...box} name={name} defaultValue={options.includes(first) ? "" : first} maxLength={maxLength} placeholder={example} autoComplete="off" className={`h-11 pr-12 placeholder:text-ink-soft ${boxStyle}`} />
          <button
            type="button"
            aria-label="Back to the list"
            title="Back to the list"
            onClick={() => change("")}
            className="absolute top-0 right-0 flex size-11 cursor-pointer items-center justify-center rounded-md text-primary -outline-offset-4 outline-primary transition-colors hover:text-ink active:opacity-70"
          >
            <LuList aria-hidden="true" className="size-5" />
          </button>
        </>
      ) : (
        <>
          <SelectBox
            {...box}
            value={choice}
            prompt={prompt}
            options={[...options.map((option) => ({ value: option, label: option })), { value: other, label: otherLabel }]}
            onChoose={(next) => (next === other ? change(next) : setChoice(next))}
          />
          {/* A dropdown leaves itself out of the form until something is chosen, which would mix up rows. */}
          <input type="hidden" name={name} value={choice} />
        </>
      )}
    </div>
  );
}
