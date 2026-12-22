import { Link } from "react-router";

type Props = { title: string; description: string };

export default function ComingSoon({ title, description }: Props) {
  return (
    <main className="page-container pt-6 pb-12">
      <h1 className="font-heading text-xl leading-snug font-semibold md:text-2xl">{title}</h1>
      <p className="mt-0.5 text-sm text-ink-soft">{description}</p>
      <Link
        to="/"
        className="mt-2 inline-flex h-11 items-center text-sm font-medium text-primary underline underline-offset-4"
      >
        See places to eat
      </Link>
    </main>
  );
}
