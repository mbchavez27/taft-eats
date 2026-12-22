import { Link } from "react-router";

export default function Navbar() {
  return (
    <header className="sticky top-0 z-50 bg-zinc-950">
      <div className="page-container flex h-14 items-center">
        <Link
          to="/"
          className="flex h-11 items-center font-display text-lg font-semibold tracking-tight text-white"
        >
          Taft Eats
          <span aria-hidden="true" className="text-primary-on-dark">
            .
          </span>
        </Link>
      </div>
    </header>
  );
}
