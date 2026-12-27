import ChoiceFieldset from "./ChoiceFieldset";

type Props = {
  tags: readonly string[];
  chosen?: readonly string[];
  onChange: (tags: readonly string[]) => void;
};

/** About two lines. The rest opens with View more. */
const firstTags = 5;

/** Any number of tags. Picking a chosen one again lets go of it. */
export default function TagChoices({ tags, chosen = [], onChange }: Props) {
  return (
    <ChoiceFieldset
      label="Good to know"
      type="checkbox"
      choices={tags.map((tag) => ({ value: tag, label: tag }))}
      chosen={chosen}
      firstCount={firstTags}
      onPick={(tag) => onChange(chosen.includes(tag) ? chosen.filter((other) => other !== tag) : [...chosen, tag])}
    />
  );
}
