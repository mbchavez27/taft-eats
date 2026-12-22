import type { IconType } from "react-icons";

type Props = {
  label: string;
  Icon: IconType;
  isEnabled: boolean;
  /** Colors and position. */
  className: string;
  onPress: () => void;
};

/** Uses `aria-disabled`, because a truly disabled button would drop keyboard focus at the end. */
export default function ArrowButton({ label, Icon, isEnabled, className, onPress }: Props) {
  return (
    <button
      type="button"
      aria-label={label}
      aria-disabled={!isEnabled}
      onClick={() => {
        if (isEnabled) onPress();
      }}
      className={`size-11 md:size-9 cursor-pointer items-center justify-center rounded-md text-ink active:opacity-70 aria-disabled:cursor-default ${className}`}
    >
      <Icon aria-hidden="true" className="size-5" />
    </button>
  );
}
