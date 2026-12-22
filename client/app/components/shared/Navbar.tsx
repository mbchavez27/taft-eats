import type { ReactNode } from "react";
import { LuCircleUser } from "react-icons/lu";
import { Link } from "react-router";
import NavIconLink from "./NavIconLink";

type Props = { search: ReactNode; viewSwitch: ReactNode };

export default function Navbar({ search, viewSwitch }: Props) {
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
        <nav aria-label="Main" className="-mr-2.5 ml-auto flex flex-wrap items-center justify-end">
          {viewSwitch}
          <span aria-hidden="true" className="mr-1 ml-3 h-5 w-px bg-surface/30" />
          <NavIconLink to="/login" label="Log in to your account" Icon={LuCircleUser} />
        </nav>
      </div>
    </header>
  );
}
