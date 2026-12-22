import { Link } from "react-router";

type Props = { listAddress: string };

export default function MapUnavailable({ listAddress }: Props) {
  return (
    <div role="alert" className="py-10 text-[0.9375rem]">
      <p className="text-ink-soft">The map couldn't load. Check your connection and try again.</p>
      <Link
        to={listAddress}
        className="inline-flex h-11 items-center font-medium text-primary underline underline-offset-4 active:opacity-70"
      >
        Back to restaurants
      </Link>
    </div>
  );
}
