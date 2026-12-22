type Props = { label: string };

/**
 * A short label for an icon in the navbar, shown on hover and keyboard focus.
 * The link around it must be `group relative` and have the same words as its `aria-label`.
 */
export default function NavTooltip({ label }: Props) {
  return (
    <span
      aria-hidden="true"
      className="pointer-events-none absolute top-full right-0 mt-1.5 hidden rounded-md bg-ink px-2 py-1 text-xs font-medium whitespace-nowrap text-surface group-hover:block group-focus-visible:block"
    >
      {label}
    </span>
  );
}
