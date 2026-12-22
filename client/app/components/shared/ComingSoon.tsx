import type { ReactNode } from "react";
import { Link } from "react-router";

type Props = { title: string; description: string; children?: ReactNode };

export default function ComingSoon({ title, description, children }: Props) {
  return (
    <main className="page-container pt-8 pb-12">
      <h1 className="text-[1.75rem] leading-tight font-bold tracking-tight md:text-[2rem]">{title}</h1>
      <p className="mt-1 text-[0.9375rem] text-ink-soft">{description}</p>
      {children}
      <Link
        to="/"
        className="mt-2 inline-flex h-11 items-center text-[0.9375rem] font-medium active:opacity-70 text-primary underline underline-offset-4"
      >
        See places to eat
      </Link>
    </main>
  );
}
