import type { ReactNode } from "react";
import { Link, NavLink } from "react-router";

const links = [
  { to: "/map", label: "Map" },
  { to: "/saved", label: "Saved" },
  { to: "/login", label: "Log in" },
] as const;

type Props = { search: ReactNode };

export default function Navbar({ search }: Props) {
  return (
    // Stays put only where it is slim. With very large text it would cover too much of the screen.
    <header className="top-0 z-50 bg-primary text-surface min-[20rem]:sticky">
      <div className="page-container flex flex-wrap items-center gap-x-1 pb-2 md:h-14 md:flex-nowrap md:gap-x-8 md:pb-0">
        <Link
          to="/"
          className="flex h-14 items-center gap-2 font-heading text-lg font-bold whitespace-nowrap min-[22rem]:tracking-widest"
        >
          <img src="/logo-light.png" alt="" width={36} height={36} className="size-9" />
          Taft Eats
        </Link>
        {/* On phones, search drops to its own line under the logo and links. */}
        <div className="order-last w-full md:order-none md:max-w-xl md:flex-1">{search}</div>
        <nav aria-label="Main" className="-mr-1.5 ml-auto flex font-heading flex-wrap min-[22rem]:-mr-2">
          {links.map(({ to, label }) => (
            <NavLink
              key={to}
              to={to}
              className="flex h-11 items-center px-1.5 text-sm min-[22rem]:px-2 font-bold whitespace-nowrap underline-offset-8 hover:underline aria-[current=page]:underline md:px-3"
            >
              {label}
            </NavLink>
          ))}
        </nav>
      </div>
    </header>
  );
}
