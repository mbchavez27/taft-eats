import ChoiceFieldset, { type Choice } from "./ChoiceFieldset";

type Props = {
  label: string;
  /** Absent when nothing is chosen. */
  value?: string;
  options: readonly Choice[];
  /** How many show before View more. Absent to show them all. */
  firstCount?: number;
  onChange: (value: string) => void;
};

/** One choice out of a few. "Any" turns the choice off. */
export default function ChoiceGroup({ label, value = "", options, firstCount = options.length, onChange }: Props) {
  return (
    <ChoiceFieldset
      label={label}
      type="radio"
      choices={[{ value: "", label: "Any" }, ...options]}
      chosen={[value]}
      firstCount={firstCount + 1}
      onPick={onChange}
    />
  );
}
