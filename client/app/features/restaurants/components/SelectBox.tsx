import type { ComponentProps } from "react";
import { LuChevronDown } from "react-icons/lu";
import { boxStyle } from "~/components/shared/box-style";

type Props = Omit<ComponentProps<"select">, "children" | "className" | "onChange"> & {
  /** Shows until something is chosen. */
  prompt: string;
  options: readonly Readonly<{ value: string; label: string }>[];
  onChoose: (value: string) => void;
};

/** The browser's own dropdown, looking like the other boxes of a form. */
export default function SelectBox({ prompt, options, onChoose, ...select }: Props) {
  return (
    <div className="relative">
      <select {...select} onChange={(event) => onChoose(event.target.value)} className={`h-11 cursor-pointer appearance-none pr-10 ${boxStyle}`}>
        <option value="" disabled>
          {prompt}
        </option>
        {options.map(({ value, label }) => (
          <option key={value} value={value}>
            {label}
          </option>
        ))}
      </select>
      <LuChevronDown aria-hidden="true" className="pointer-events-none absolute top-1/2 right-3 size-4 -translate-y-1/2" />
    </div>
  );
}
