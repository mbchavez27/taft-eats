type Props = { school: string };

/** Beside the name of someone with a school email. */
export default function SchoolBadge({ school }: Props) {
  return (
    <span className="ml-1.5 inline-block rounded-md border border-primary/50 px-1.5 align-middle text-xs leading-5 font-semibold tracking-normal text-primary">
      {school}
    </span>
  );
}
