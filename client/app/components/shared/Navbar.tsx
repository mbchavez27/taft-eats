import type { ReactNode } from "react";
import { LuLogIn, LuMap } from "react-icons/lu";
import { Link, NavLink } from "react-router";

type Props = { search: ReactNode };

export default function Navbar({ search }: Props) {
  return (
    // Stays put only where it is slim. With very large text it would cover too much of the screen.
    <header className="top-0 z-50 bg-primary text-surface min-[20rem]:sticky">
      <div className="page-container flex flex-wrap items-center gap-x-1 pb-3 md:min-h-16 md:gap-x-4 md:pb-0 xl:grid xl:gap-x-6 xl:grid-cols-[1fr_minmax(0,36rem)_1fr]">
        <Link
          to="/"
          className="flex h-14 items-center gap-2.5 font-heading text-[1.0625rem] font-bold whitespace-nowrap min-[22rem]:tracking-widest md:gap-3"
        >
          <img src="/logo-light.png" alt="" width={36} height={36} className="size-9 max-w-none" />
          Taft Eats
        </Link>
        {/* On phones, search drops to its own line under the logo and links. */}
        <div className="order-last w-full md:order-none md:min-w-48 md:flex-1">{search}</div>
        <nav
          aria-label="Main"
          className="ml-auto flex flex-wrap items-center font-heading text-sm font-semibold whitespace-nowrap md:gap-x-3 md:text-[0.9375rem]"
        >
          <NavLink
            to="/map"
            className="flex h-11 items-center gap-2 rounded-md px-3 underline-offset-4 hover:bg-surface/10 active:opacity-70 aria-[current=page]:underline"
          >
            <LuMap aria-hidden="true" className="hidden size-5 shrink-0 min-[22rem]:block" />
            Map
          </NavLink>
          {/* The link is 44px tall for easy tapping. The button drawn inside it is slimmer. */}
          <NavLink to="/login" className="group flex h-11 items-center rounded-md active:opacity-70">
            <span className="flex h-10 items-center gap-2 rounded-md bg-surface px-4 text-primary underline-offset-4 group-hover:bg-primary-soft group-aria-[current=page]:underline">
              <LuLogIn aria-hidden="true" className="hidden size-5 shrink-0 min-[24rem]:block" />
              Log in
            </span>
          </NavLink>
        </nav>
      </div>
    </header>
  );
}
