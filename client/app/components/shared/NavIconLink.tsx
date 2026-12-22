import type { IconType } from "react-icons";
import { Link, useLocation } from "react-router";
import NavTooltip from "./NavTooltip";

type Props = { to: string; label: string; Icon: IconType };

export default function NavIconLink({ to, label, Icon }: Props) {
  const isCurrentPage = useLocation().pathname === to;

  return (
    <Link
      to={to}
      aria-current={isCurrentPage ? "page" : undefined}
      aria-label={label}
      className="group relative flex size-11 items-center justify-center rounded-md hover:bg-surface/10 active:opacity-70"
    >
      <Icon aria-hidden="true" className="size-6" />
      {isCurrentPage && (
        <span aria-hidden="true" className="absolute bottom-1 h-0.5 w-6 bg-surface" />
      )}
      <NavTooltip label={label} />
    </Link>
  );
}
