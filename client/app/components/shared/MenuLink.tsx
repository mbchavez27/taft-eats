import type { IconType } from "react-icons";
import { Link } from "react-router";

type Props = { to: string; label: string; Icon: IconType; isCurrent: boolean };

/** One row in the sidebar. */
export default function MenuLink({ to, label, Icon, isCurrent }: Props) {
  return (
    <Link
      to={to}
      aria-current={isCurrent ? "page" : undefined}
      className="flex min-h-12 items-center gap-3 rounded-md px-3 font-medium outline-primary transition-colors hover:bg-line/40 active:opacity-70 aria-[current=page]:bg-primary-soft aria-[current=page]:text-primary"
    >
      <Icon aria-hidden="true" className="size-5 shrink-0" />
      {label}
    </Link>
  );
}
