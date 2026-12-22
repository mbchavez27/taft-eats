import type { ReactNode } from "react";
import { Link, NavLink } from "react-router";

type Props = { search: ReactNode };

const linkClass =
  "flex h-11 items-center rounded-md px-3 underline-offset-4 hover:text-surface active:opacity-70 aria-[current=page]:text-surface aria-[current=page]:underline";

export default function Navbar({ search }: Props) {
  return (
    // Stays put only where it is slim. With very large text it would cover too much of the screen.
    <header className="top-0 z-50 bg-primary text-surface min-[20rem]:sticky">
      <div className="page-container flex flex-wrap items-center gap-x-4 pb-3 md:min-h-14 md:pb-0">
        <Link
          to="/"
          className="flex h-14 items-center gap-2 text-lg font-bold tracking-tight whitespace-nowrap"
        >
          <img src="/logo-light.png" alt="" width={32} height={32} className="size-8 max-w-none" />
          Taft Eats
        </Link>
        {/* On phones, search drops to its own line under the name and links. */}
        <div className="order-last w-full md:order-none md:w-64">{search}</div>
        <nav
          aria-label="Main"
          className="-mr-3 ml-auto flex flex-wrap items-center text-[0.9375rem] font-medium whitespace-nowrap"
        >
          <NavLink to="/map" className={`${linkClass} text-surface/85`}>
            Map
          </NavLink>
          <span aria-hidden="true" className="mx-1 h-5 w-px bg-surface/30" />
          <NavLink to="/login" className={linkClass}>
            Log in
          </NavLink>
        </nav>
      </div>
    </header>
  );
}
