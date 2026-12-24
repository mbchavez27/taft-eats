import type { ReactNode } from "react";
import PageLink from "./PageLink";
import SideMenu from "./SideMenu";

type Props = {
  search: ReactNode;
  viewSwitch: ReactNode;
  viewMenu: ReactNode;
  accountLink: ReactNode;
  sideAccount: ReactNode;
};

/** Laptops show every link. Phones and tablets show search and a burger icon with the rest. */
export default function Navbar({ search, viewSwitch, viewMenu, accountLink, sideAccount }: Props) {
  return (
    // Stays put only where it is slim. With very large text it would cover too much of the screen.
    // The name keeps it on top while a card's photo grows into a page.
    <header className="[view-transition-name:navbar] @container relative top-0 z-50 bg-primary text-surface min-[20rem]:sticky">
      <div className="page-container flex flex-wrap items-center gap-x-1">
        <PageLink
          to="/"
          className="flex h-14 items-center gap-2 text-lg font-bold tracking-tight whitespace-nowrap"
        >
          <img src="/logo-light.png" alt="" width={32} height={32} className="size-8 max-w-none" />
          Taft Eats
        </PageLink>
        <div className="-mr-2.5 ml-auto flex items-center">
          {search}
          <nav aria-label="Main" className="hidden items-center lg:flex">
            {viewSwitch}
            <span aria-hidden="true" className="mr-1 ml-3 h-5 w-px bg-surface/30" />
            {accountLink}
          </nav>
          <div className="lg:hidden">
            <SideMenu account={sideAccount}>{viewMenu}</SideMenu>
          </div>
        </div>
      </div>
    </header>
  );
}
