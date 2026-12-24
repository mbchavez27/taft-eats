import type { ReactNode } from "react";
import { LuArrowRight } from "react-icons/lu";
import { Link } from "react-router";
import { tallSandButtonStyle } from "./button-style";

type Props = { title: string; description: string; children?: ReactNode };

export default function ComingSoon({ title, description, children }: Props) {
  return (
    <main className="page-container pt-8 pb-12">
      <h1 className="text-[1.75rem] leading-tight font-bold tracking-tight md:text-[2rem]">{title}</h1>
      <p className="mt-1 text-[0.9375rem] text-ink-soft">{description}</p>
      {children}
      <Link
        to="/"
        className={`mt-5 text-[0.9375rem] ${tallSandButtonStyle}`}
      >
        See places to eat
        <LuArrowRight aria-hidden="true" className="size-4 shrink-0" />
      </Link>
    </main>
  );
}
