import type { FilterParam } from "../domain/restaurant-filters.domain";

type Props = {
  label: string;
  name: FilterParam;
  /** Absent when the filter is off. */
  value?: string;
  options: readonly Readonly<{ value: string; label: string }>[];
  onChange: (value: string) => void;
};

export default function FilterSelect({ label, name, value, options, onChange }: Props) {
  const color = value
    ? "bg-primary-soft font-medium text-primary"
    : "bg-line/60 text-ink";

  return (
    <div className="relative">
      <select
        aria-label={label}
        name={name}
        value={value ?? ""}
        onChange={(event) => onChange(event.target.value)}
        className={`h-11 w-full appearance-none cursor-pointer rounded-md pr-5 pl-2.5 text-base active:opacity-70 md:h-10 md:text-[0.9375rem] ${color}`}
      >
        {/* Doubles as the visible label, and turns the filter off when picked. */}
        <option value="">{label}</option>
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
      <svg
        aria-hidden="true"
        viewBox="0 0 12 12"
        className={`pointer-events-none absolute top-1/2 right-1.5 size-3 -translate-y-1/2 fill-none stroke-current stroke-2 ${value ? "text-primary" : "text-ink-soft"}`}
      >
        <path d="m2 4 4 4 4-4" />
      </svg>
    </div>
  );
}
