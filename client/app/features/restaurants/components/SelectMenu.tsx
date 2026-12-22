import type { IconType } from "react-icons";
import { LuChevronDown } from "react-icons/lu";
import { controlStyle } from "./control-style";

type Props = {
  label: string;
  name: string;
  Icon: IconType;
  /** Absent when nothing is chosen. */
  value?: string;
  options: readonly Readonly<{ value: string; label: string }>[];
  onChange: (value: string) => void;
};

/**
 * The browser's own dropdown, invisible on top of a small icon and text. iPhones zoom in on
 * dropdowns with text under 16px, so the real one stays at 16px and only the words are small.
 */
export default function SelectMenu({ label, name, Icon, value, options, onChange }: Props) {
  const chosen = options.find((option) => option.value === value);

  return (
    <div className={`inline-flex outline-primary has-focus-visible:outline-2 ${controlStyle(chosen !== undefined)}`}>
      <Icon aria-hidden="true" className="size-4 shrink-0" />
      <span aria-hidden="true">{chosen?.label ?? label}</span>
      <LuChevronDown aria-hidden="true" className="-ml-0.5 size-3.5 shrink-0" />
      <select
        aria-label={label}
        name={name}
        value={value ?? ""}
        onChange={(event) => onChange(event.target.value)}
        className="absolute inset-0 size-full cursor-pointer appearance-none text-base text-ink opacity-0"
      >
        {/* Turns the choice off when picked. */}
        <option value="">{label}</option>
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
    </div>
  );
}
