import { LuArrowLeft } from "react-icons/lu";
import { Link } from "react-router";
import { solidButtonStyle } from "~/components/shared/button-style";

type Props = { listAddress: string };

export default function MapUnavailable({ listAddress }: Props) {
  return (
    <div role="alert" className="py-10 text-[0.9375rem]">
      <p className="text-ink-soft">The map couldn't load. Check your connection and try again.</p>
      <Link
        to={listAddress}
        className={`mt-4 ${solidButtonStyle}`}
      >
        <LuArrowLeft aria-hidden="true" className="size-4 shrink-0" />
        Back to restaurants
      </Link>
    </div>
  );
}
